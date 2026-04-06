import React from 'react';

const steps = [
  { icon: '🌐', label: 'Globe loads & rotates' },
  { icon: '📍', label: 'User clicks location' },
  { icon: '⚙️', label: 'Select disaster type' },
  { icon: '🎛️', label: 'Adjust parameters' },
  { icon: '⚡', label: 'Run simulation' },
  { icon: '🔴', label: 'Impact on globe' },
  { icon: '📊', label: 'View results' },
];

const techStack = [
  { name: 'React 18', role: 'UI Framework', color: '#61dafb' },
  { name: 'react-globe.gl', role: 'Globe Engine', color: '#ff6b35' },
  { name: 'Three.js', role: '3D Rendering', color: '#00ff88' },
  { name: 'OpenWeather API', role: 'Live Weather', color: '#ffd60a' },
  { name: 'HTML5 Canvas', role: 'Star Animation', color: '#c77dff' },
  { name: 'CSS3 Glass', role: 'UI Theme', color: '#48cae4' },
];

export default function WorkflowDiagram() {
  return (
    <section id="workflow">
      <div style={{ position: 'relative', zIndex: 2 }}>
        <p className="section-label">04 · Design Layout</p>
        <h2 className="section-title">
          System <span className="gradient-text">workflow</span>
        </h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: 560 }}>
          Pictorial representation of the user journey from initial load to simulation output.
        </p>

        <div className="workflow-flow">
          {steps.map((s, i) => (
            <React.Fragment key={i}>
              <div className="flow-step">
                <div className="flow-icon-wrap">{s.icon}</div>
                <span className="flow-label">{s.label}</span>
              </div>
              {i < steps.length - 1 && <span className="flow-arrow">›</span>}
            </React.Fragment>
          ))}
        </div>

        {/* Architecture diagram */}
        <div style={{ marginTop: 60 }}>
          <p className="section-label" style={{ marginBottom: 20 }}>Tech Architecture</p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 16
          }}>
            {techStack.map((t, i) => (
              <div
                key={i}
                className="glass-card"
                style={{
                  borderColor: `${t.color}33`,
                  display: 'flex', flexDirection: 'column', gap: 6,
                  padding: '20px 22px',
                }}
              >
                <span style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  color: t.color,
                }}>{t.name}</span>
                <span style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  letterSpacing: '0.1em',
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                }}>{t.role}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Data flow diagram SVG */}
        <div style={{ marginTop: 50 }} className="glass-card">
          <p className="section-label" style={{ marginBottom: 20 }}>Data Flow</p>
          <svg viewBox="0 0 800 180" style={{ width: '100%', height: 'auto' }}>
            {/* Boxes */}
            {[
              { x: 20,  label: 'User Input', sub: 'Params + Location' },
              { x: 220, label: 'Calc Engine', sub: 'Severity Model' },
              { x: 420, label: 'Globe View', sub: 'react-globe.gl' },
              { x: 620, label: 'Result Panel', sub: 'Stats + Alerts' },
            ].map((b, i) => (
              <g key={i}>
                <rect x={b.x} y={40} width={160} height={80} rx="10"
                  fill="rgba(0,212,255,0.06)" stroke="rgba(0,212,255,0.25)" strokeWidth="1"/>
                <text x={b.x + 80} y={80} textAnchor="middle"
                  fill="#e8f4f8" fontFamily="Orbitron" fontSize="11" fontWeight="700">
                  {b.label}
                </text>
                <text x={b.x + 80} y={100} textAnchor="middle"
                  fill="#6b8fa3" fontFamily="Share Tech Mono" fontSize="9">
                  {b.sub}
                </text>
              </g>
            ))}
            {/* Arrows */}
            {[200, 400, 600].map(x => (
              <g key={x}>
                <line x1={x} y1={80} x2={x + 20} y2={80}
                  stroke="rgba(0,212,255,0.5)" strokeWidth="1.5" markerEnd="url(#arr)"/>
              </g>
            ))}
            <defs>
              <marker id="arr" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
                <path d="M0,0 L6,3 L0,6 Z" fill="rgba(0,212,255,0.6)"/>
              </marker>
            </defs>
            {/* Weather API bubble */}
            <ellipse cx="400" cy="160" rx="80" ry="18"
              fill="rgba(255,214,10,0.08)" stroke="rgba(255,214,10,0.3)" strokeWidth="1"/>
            <text x="400" y="165" textAnchor="middle"
              fill="#ffd60a" fontFamily="Share Tech Mono" fontSize="10">
              OpenWeather API
            </text>
            <line x1="400" y1="142" x2="400" y2="120"
              stroke="rgba(255,214,10,0.4)" strokeWidth="1" strokeDasharray="4,3"/>
          </svg>
        </div>
      </div>
    </section>
  );
}