import React from 'react';

const stats = [
  { val: '400+', label: 'Natural disasters / year' },
  { val: '150M', label: 'People affected annually' },
  { val: '$280B', label: 'Economic losses yearly' },
  { val: '72hrs', label: 'Critical early-warning window' },
];

export default function ProblemDescription() {
  return (
    <section id="problem">
      <div style={{ maxWidth: 900, position: 'relative', zIndex: 2 }}>
        <p className="section-label">02 · Problem Description</p>
        <h2 className="section-title">
          Why does <span className="gradient-text">disaster awareness</span> matter?
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: 680 }}>
          Natural disasters cause massive human suffering and economic losses globally.
          Existing warning systems are fragmented, technical, and inaccessible to the general public.
          There is a critical need for an intuitive, visual platform that communicates risk
          clearly — enabling faster decision-making for individuals, communities, and governments.
        </p>

        <div className="problem-grid">
          {stats.map((s, i) => (
            <div key={i} className="glass-card">
              <span className="stat-big">{s.val}</span>
              <span className="stat-label">{s.label}</span>
            </div>
          ))}
        </div>

        <div className="glass-card" style={{ marginTop: 28 }}>
          <p className="section-label" style={{ marginBottom: 10 }}>Problem Statement</p>
          <p style={{ fontSize: '1.05rem', fontStyle: 'italic', lineHeight: 1.9 }}>
            "Design and implement an interactive web-based disaster impact visualizer
            that integrates geospatial mapping, real-time weather data, and configurable
            simulation parameters to model the severity and reach of natural disasters —
            enabling educational awareness and informed decision-making through
            compelling visual analytics."
          </p>
        </div>

        <div className="glass-card" style={{ marginTop: 20 }}>
          <p className="section-label" style={{ marginBottom: 10 }}>Our Approach</p>
          <p style={{ color: 'var(--text-muted)' }}>
            We use <strong style={{ color: 'var(--accent-cyan)' }}>interactive geospatial visualization</strong> to
            simulate disaster impacts in a user-friendly and educational way. The system combines
            physics-based parameter models with an interactive globe and a live weather intelligence
            layer — all wrapped in a space-age dark UI that makes complex data immediately interpretable.
          </p>
        </div>
      </div>
    </section>
  );
}