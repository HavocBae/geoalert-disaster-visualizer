import React, { useState, useCallback, useEffect } from 'react';
import { DISASTERS } from '../data/disasters';

function SeverityLabel({ severity, color }) {
  return (
    <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 900, color, letterSpacing: '0.05em' }}>
      {severity}%
    </div>
  );
}

export default function DisasterSimulator() {
  const [activeId, setActiveId] = useState('earthquake');
  const disaster = DISASTERS.find(d => d.id === activeId);
  const [loading, setLoading] = useState(false);

  const initValues = (d) => Object.fromEntries((d || disaster).params.map(p => [p.id, p.default]));
  const [values, setValues] = useState(() => initValues(disaster));
  const [result, setResult] = useState(null);
  const [ran, setRan] = useState(false);

  // Listen for chip clicks from Hero
  useEffect(() => {
    const handler = (e) => {
      const id = e.detail;
      if (!DISASTERS.find(d => d.id === id)) return;
      const d = DISASTERS.find(x => x.id === id);
      setActiveId(id);
      setValues(initValues(d));
      setResult(null);
      setRan(false);
    };
    window.addEventListener('setDisaster', handler);
    return () => window.removeEventListener('setDisaster', handler);
  }, []);

  const handleTabChange = (id) => {
    const d = DISASTERS.find(x => x.id === id);
    setActiveId(id);
    setValues(initValues(d));
    setResult(null);
    setRan(false);
  };

  const runSimulation = useCallback(() => {
    setLoading(true);
    setTimeout(() => {
      const res = disaster.computeResult(values);
      setResult(res);
      setRan(true);
      setLoading(false);
    }, 600);
  }, [disaster, values]);

  const severityColor = result
    ? result.severity > 70 ? 'var(--accent-red)'
    : result.severity > 40 ? 'var(--accent-orange)'
    : 'var(--accent-green)'
    : disaster.color;

  return (
    <section id="simulator">
      <div style={{ position: 'relative', zIndex: 2 }}>
        <p className="section-label">06 · Disaster Simulator</p>
        <h2 className="section-title">Run a <span className="gradient-text">simulation</span></h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 36, maxWidth: 560 }}>
          Select a disaster type, adjust scientific parameters, and compute estimated impact severity and casualties.
        </p>

        <div className="simulator-tabs">
          {DISASTERS.map(d => (
            <button key={d.id}
              className={`sim-tab ${activeId === d.id ? 'active' : ''}`}
              style={{
                borderColor: d.color,
                color: activeId === d.id ? 'var(--bg-deep)' : d.color,
                background: activeId === d.id ? d.color : 'transparent',
              }}
              onClick={() => handleTabChange(d.id)}
            >
              {d.icon} {d.name}
            </button>
          ))}
        </div>

        <div className="glass-card" style={{ borderColor: disaster.borderColor }}>
          <div className="simulator-body">
            {/* Inputs */}
            <div className="sim-input-group">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, color: disaster.color, marginBottom: 8 }}>
                {disaster.icon} {disaster.name} Parameters
              </h3>
              {disaster.params.map(p => (
                <div key={p.id}>
                  <div className="sim-label">{p.label}</div>
                  <div className="sim-range-wrap">
                    <input type="range" className="sim-range"
                      min={p.min} max={p.max} step={p.step} value={values[p.id]}
                      style={{
                        accentColor: disaster.color,
                        background: `linear-gradient(90deg, ${disaster.color} ${((values[p.id]-p.min)/(p.max-p.min))*100}%, rgba(255,255,255,0.1) ${((values[p.id]-p.min)/(p.max-p.min))*100}%)`,
                      }}
                      onChange={e => setValues(v => ({ ...v, [p.id]: parseFloat(e.target.value) }))}
                    />
                    <span className="sim-range-val" style={{ color: disaster.color }}>{values[p.id]}{p.unit}</span>
                  </div>
                </div>
              ))}
              <button className="sim-btn" style={{ background: disaster.color, color: '#010409' }} onClick={runSimulation}>
                {loading ? '⏳ Computing…' : '⚡ Run Simulation'}
              </button>
            </div>

            {/* Results */}
            <div className="sim-result">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                Impact Assessment
              </h3>
              {!ran && !loading && (
                <div style={{
                  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.82rem',
                  letterSpacing: '0.1em', padding: '40px 0', textAlign: 'center',
                  border: '1px dashed rgba(255,255,255,0.08)', borderRadius: 12,
                }}>
                  Adjust parameters and<br />click Run Simulation
                </div>
              )}
              {loading && (
                <div style={{
                  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexDirection: 'column', gap: 16, padding: '40px 0',
                }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: '50%',
                    border: `3px solid ${disaster.color}33`,
                    borderTop: `3px solid ${disaster.color}`,
                    animation: 'spin-slow 0.8s linear infinite',
                  }} />
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)', letterSpacing: '0.15em' }}>
                    COMPUTING…
                  </span>
                </div>
              )}
              {ran && result && !loading && (
                <>
                  <div>
                    <div className="sim-label">Overall Severity</div>
                    <SeverityLabel severity={result.severity} color={severityColor} />
                    <div className="severity-meter">
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1rem', color: severityColor, marginBottom: 6 }}>
                        {result.label}
                      </div>
                      <div className="meter-bar-bg">
                        <div className="meter-bar-fill" style={{
                          width: `${result.severity}%`,
                          background: `linear-gradient(90deg, ${disaster.color}, ${severityColor})`,
                        }} />
                      </div>
                    </div>
                  </div>
                  <div>
                    {result.stats.map((s, i) => (
                      <div key={i} className="result-stat">
                        <span className="result-stat-key">{s.key}</span>
                        <span className="result-stat-val" style={{ color: disaster.color }}>{s.val}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{
                    padding: '14px 18px',
                    background: disaster.glowColor,
                    border: `1px solid ${disaster.borderColor}`,
                    borderRadius: 10,
                    fontFamily: 'var(--font-mono)', fontSize: '0.78rem',
                    color: 'var(--text-muted)', lineHeight: 1.8,
                  }}>
                    🌐 Impact radius: ~{result.radius} km from epicenter<br/>
                    ⚠️ Est. directly affected: {result.casualties.toLocaleString()} people
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}