import React from 'react';
import { DISASTERS } from '../data/disasters';

export default function ModulesSection() {
  return (
    <section id="modules">
      <div style={{ position: 'relative', zIndex: 2 }}>
        <p className="section-label">03 · Module Details</p>
        <h2 className="section-title">
          Five disaster modules,<br />
          <span className="gradient-text">one unified platform.</span>
        </h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: 560 }}>
          Each module is purpose-built with domain-specific parameters,
          scientific calculation models, and distinct visual identities.
        </p>

        <div className="modules-grid">
          {DISASTERS.map(d => (
            <div
              key={d.id}
              className="module-card"
              style={{
                borderColor: d.borderColor,
                background: `linear-gradient(135deg, ${d.glowColor}, rgba(10,18,40,0.6))`,
              }}
            >
              <div className="module-icon">{d.icon}</div>
              <div className="module-name" style={{ color: d.color }}>{d.name}</div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 16 }}>
                {d.description}
              </p>
              <ul className="module-features">
                {d.features.map((f, i) => (
                  <li key={i} style={{ color: d.color }}>{f}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}