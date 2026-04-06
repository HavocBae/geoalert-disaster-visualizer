import React, { useRef, useEffect, Suspense, lazy } from 'react';
import { DISASTERS } from '../data/disasters';

const Globe = lazy(() => import('react-globe.gl'));

function HeroGlobe() {
  const globeRef = useRef();

  useEffect(() => {
    // Auto-rotate
    const globe = globeRef.current;
    if (!globe) return;
    globe.controls().autoRotate = true;
    globe.controls().autoRotateSpeed = 0.6;
    globe.controls().enableZoom = false;
    globe.controls().enablePan = false;
    globe.controls().enableRotate = false;
    globe.pointOfView({ altitude: 2.2 });
  }, []);

  return (
    <Globe
      ref={globeRef}
      width={460}
      height={460}
      globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
      bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
      backgroundImageUrl={null}
      backgroundColor="rgba(0,0,0,0)"
      atmosphereColor="rgba(100,180,255,0.5)"
      atmosphereAltitude={0.25}
      showGraticules={false}
    />
  );
}

function GlobeLoader() {
  return (
    <div style={{
      width: 460, height: 460,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column', gap: 16,
    }}>
      <div style={{
        width: 72, height: 72, borderRadius: '50%',
        border: '2px solid rgba(0,180,255,0.15)',
        borderTop: '2px solid #00d4ff',
        animation: 'spin-slow 1s linear infinite',
      }} />
      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.72rem', letterSpacing: '0.2em', color: '#6b8fa3' }}>
        LOADING EARTH…
      </span>
    </div>
  );
}

export default function HeroSection() {
  const handleChipClick = (id) => {
    document.querySelector('#simulator')?.scrollIntoView({ behavior: 'smooth' });
    window.dispatchEvent(new CustomEvent('setDisaster', { detail: id }));
  };

  return (
    <section id="hero" style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      padding: '0 6vw',
      paddingTop: 64,
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Nebula background blobs */}
      <div style={{
        position: 'absolute', top: '10%', right: '30%',
        width: 600, height: 600, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,80,200,0.07) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '5%', left: '20%',
        width: 400, height: 400, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(120,0,200,0.05) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr auto',
        alignItems: 'center',
        gap: '6vw',
        width: '100%',
        maxWidth: 1400,
        margin: '0 auto',
        position: 'relative', zIndex: 2,
      }}>
        {/* ── LEFT: Text ── */}
        <div>
          {/* Eyebrow */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            marginBottom: 28,
            animation: 'fadeUp 0.7s ease both',
          }}>
            <div style={{ width: 36, height: 1, background: 'var(--accent-cyan)' }} />
            <span style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '0.72rem', letterSpacing: '0.32em',
              color: 'var(--accent-cyan)', textTransform: 'uppercase',
            }}>
              Mini Project
            </span>
          </div>

          {/* Title */}
          <h1 style={{
            fontFamily: 'Orbitron, monospace',
            fontSize: 'clamp(2.6rem, 5.5vw, 5rem)',
            fontWeight: 900, lineHeight: 1.05,
            marginBottom: 28,
            animation: 'fadeUp 0.7s ease 0.12s both',
          }}>
            Global Disaster<br />
            <span style={{ color: 'var(--accent-orange)' }}>Impact</span>{' '}
            <span style={{ color: 'var(--accent-orange)' }}>Visualizer</span>
          </h1>

          {/* Description */}
          <p style={{
            fontFamily: 'Syne, sans-serif',
            fontSize: '1.1rem', lineHeight: 1.75,
            color: 'var(--text-muted)',
            maxWidth: 580, marginBottom: 36,
            animation: 'fadeUp 0.7s ease 0.22s both',
          }}>
            An interactive geospatial dashboard that simulates natural disaster impacts —
            combining live weather intelligence, 3D globe visualization, and real-time
            severity modelling across five major disaster categories.
          </p>

          {/* Chips */}
          <div style={{
            display: 'flex', flexWrap: 'wrap', gap: 12,
            marginBottom: 44,
            animation: 'fadeUp 0.7s ease 0.32s both',
          }}>
            {DISASTERS.map(d => (
              <span
                key={d.id}
                className={`chip ${d.chipClass}`}
                onClick={() => handleChipClick(d.id)}
                style={{ cursor: 'pointer', fontFamily: 'Syne, sans-serif', fontWeight: 600 }}
                title={`Go to ${d.name} simulator`}
              >
                {d.icon} {d.name}
              </span>
            ))}
          </div>

          {/* Scroll hint */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '0.72rem', letterSpacing: '0.25em',
            color: 'var(--text-muted)',
            animation: 'fadeUp 0.7s ease 0.42s both',
          }}>
            <div style={{
              width: 48, height: 1,
              background: 'var(--text-muted)',
              position: 'relative', overflow: 'hidden',
            }}>
              <div style={{
                position: 'absolute', top: 0, left: '-100%',
                width: '100%', height: '100%',
                background: 'var(--accent-cyan)',
                animation: 'slide-line 2s ease infinite',
              }} />
            </div>
            Scroll to explore
          </div>
        </div>

        {/* ── RIGHT: Globe ── */}
        <div style={{
          position: 'relative',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          animation: 'fadeUp 0.9s ease 0.2s both',
        }}>
          {/* Orbit rings */}
          <div style={{
            position: 'absolute',
            width: 520, height: 520,
            border: '1px dashed rgba(0,180,255,0.1)',
            borderRadius: '50%',
            animation: 'spin-slow 50s linear infinite',
            pointerEvents: 'none',
          }} />
          <div style={{
            position: 'absolute',
            width: 580, height: 580,
            border: '1px solid rgba(0,180,255,0.05)',
            borderRadius: '50%',
            animation: 'spin-slow 80s linear infinite reverse',
            pointerEvents: 'none',
          }} />

          {/* Glow behind globe */}
          <div style={{
            position: 'absolute',
            width: 420, height: 420, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(0,120,255,0.18) 0%, transparent 70%)',
            filter: 'blur(30px)',
            pointerEvents: 'none',
          }} />

          <Suspense fallback={<GlobeLoader />}>
            <HeroGlobe />
          </Suspense>

          {/* Floating stat badges */}
          {[
            { label: '400+', sub: 'Disasters / yr',   style: { top: '14%', left: '-16%' },  color: '#ff6b35', delay: '0.5s' },
            { label: '150M', sub: 'People affected',   style: { bottom: '18%', left: '-18%' }, color: '#48cae4', delay: '0.65s' },
            { label: '5',    sub: 'Disaster modules',  style: { top: '18%', right: '-14%' },  color: '#00ff88', delay: '0.8s' },
          ].map((b, i) => (
            <div key={i} style={{
              position: 'absolute', ...b.style,
              background: 'rgba(4,10,28,0.92)',
              border: `1px solid ${b.color}30`,
              borderLeft: `3px solid ${b.color}`,
              borderRadius: 12, padding: '12px 18px',
              backdropFilter: 'blur(16px)',
              minWidth: 110,
              animation: `fadeUp 0.7s ease ${b.delay} both`,
            }}>
              <div style={{
                fontFamily: 'Orbitron, monospace',
                fontSize: '1.5rem', fontWeight: 900, color: b.color, lineHeight: 1,
              }}>{b.label}</div>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '0.62rem', letterSpacing: '0.1em',
                color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: 4,
              }}>{b.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile: hide globe */}
      <style>{`
        @media (max-width: 860px) {
          #hero > div > div:last-child { display: none !important; }
          #hero > div { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}