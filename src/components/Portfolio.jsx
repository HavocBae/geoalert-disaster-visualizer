import React from 'react';

export default function Portfolio() {
  return (
    <section id="portfolio" className="portfolio-section">
      <div style={{ position: 'relative', zIndex: 2 }}>
        <p className="section-label" style={{ justifyContent: 'center', display: 'flex' }}>
          09 · Developer Portfolio
        </p>
        <h2 className="section-title" style={{ textAlign: 'center' }}>
          Built by a <span className="gradient-text">curious engineer</span>
        </h2>
        <p style={{
          fontFamily: 'var(--font-body)', fontWeight: 500,
          color: 'var(--text-muted)', maxWidth: 520,
          margin: '0 auto 8px', textAlign: 'center', fontSize: '1rem',
        }}>
          Explore more of my projects, skills, and background —
          from full-stack web development to machine learning and data visualization.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <a
            href="/Reet_Shrivastav_Resume_web.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="portfolio-link"
          >
            📄 View Resume
            <span style={{ fontSize: '1.1rem' }}>↗</span>
          </a>
        </div>

        <div style={{
          display: 'flex', gap: 20, justifyContent: 'center',
          marginTop: 36, flexWrap: 'wrap',
        }}>
          {[
            { label: 'GitHub',   href: 'https://github.com/HavocBae',                            icon: '⌨️' },
            { label: 'LinkedIn', href: 'https://linkedin.com/in/reet-shrivastav-5126b531b',       icon: '💼' },
          ].map((l, i) => (
            <a
              key={i}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontFamily: 'var(--font-body)', fontSize: '0.88rem', fontWeight: 600,
                letterSpacing: '0.06em', color: 'var(--text-muted)',
                textDecoration: 'none', padding: '11px 24px',
                border: '1px solid var(--border-glow)',
                borderRadius: 10, transition: 'color 0.2s, border-color 0.2s, transform 0.2s',
                display: 'flex', alignItems: 'center', gap: 8,
              }}
              onMouseEnter={e => {
                e.currentTarget.style.color = 'var(--accent-cyan)';
                e.currentTarget.style.borderColor = 'rgba(0,212,255,0.4)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.color = 'var(--text-muted)';
                e.currentTarget.style.borderColor = 'var(--border-glow)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              {l.icon} {l.label}
            </a>
          ))}
        </div>
      </div>

      <div className="footer-bar">
        <p>GEOALERT · Global Disaster Impact Visualizer · Mini Project 2024–25</p>
        <p style={{ marginTop: 6, opacity: 0.45, fontSize: '0.76rem' }}>
          © 2025 · Built with React · react-globe.gl · OpenWeatherMap · All simulation data is educational
        </p>
      </div>
    </section>
  );
}