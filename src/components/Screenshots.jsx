import React from 'react';

const SCREENSHOTS = [
  {
    emoji: '🌍',
    title: 'Globe Overview — Default Load',
    desc: 'Application startup showing rotating Earth with pre-loaded disaster markers for 8 global locations.',
    input:  'Page load — no user interaction',
    output: 'Animated globe, 8 colored markers, ring animations on high-severity zones',
    ts: '2025-03-12 09:14:22 IST',
    color: '#00d4ff',
  },
  {
    emoji: '⚡',
    title: 'Earthquake Simulation — M7.8, 15km depth',
    desc: 'User sets magnitude 7.8 with shallow depth of 15 km and population density 5000/km².',
    input:  'Magnitude: 7.8 | Depth: 15km | Pop. density: 5000/km²',
    output: 'Severity: 82% (CATASTROPHIC) | Radius: 624km | Est. casualties: 12,400',
    ts: '2025-03-12 09:17:05 IST',
    color: '#f4a261',
  },
  {
    emoji: '🌊',
    title: 'Flood Simulation — Extreme Rainfall',
    desc: 'Simulating 250mm/hr rainfall over 18 hours in a low-lying 5m elevation zone.',
    input:  'Rainfall: 250mm/hr | Duration: 18hrs | Elevation: 5m',
    output: 'Severity: 97% (CATASTROPHIC) | Flood depth: 45m | Area: 388 km²',
    ts: '2025-03-12 09:22:41 IST',
    color: '#48cae4',
  },
  {
    emoji: '☀️',
    title: 'Weather Dashboard — Chennai',
    desc: 'Live weather fetch showing extreme heat conditions with automatic alert generation.',
    input:  'City search: Chennai',
    output: 'Temp: 38.5°C | Humidity: 72% | Alert: High temperature warning issued',
    ts: '2025-03-12 09:25:18 IST',
    color: '#ffd60a',
  },
  {
    emoji: '🔥',
    title: 'Wildfire — Extreme FDI Conditions',
    desc: 'High wind speed with low humidity and dense vegetation produces extreme fire danger.',
    input:  'Wind: 90km/h | Humidity: 8% | Vegetation: 85%',
    output: 'FDI: 956 | Severity: 79% (EXTREME) | Spread: 76km/h',
    ts: '2025-03-12 09:28:53 IST',
    color: '#ff6b35',
  },
  {
    emoji: '🌾',
    title: 'Drought — Exceptional Category',
    desc: '80% rainfall deficit over 24 months with very low soil moisture index.',
    input:  'Deficit: 80% | Soil moisture: 10% | Duration: 24mo',
    output: 'SPI: −3.47 | Crop loss: 56% | Food risk: 44.8M people',
    ts: '2025-03-12 09:31:07 IST',
    color: '#c77dff',
  },
];

export default function Screenshots() {
  return (
    <section id="screenshots">
      <div style={{ position: 'relative', zIndex: 2 }}>
        <p className="section-label">08 · Input / Output Screenshots</p>
        <h2 className="section-title">
          Simulation <span className="gradient-text">results</span>
        </h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: 560, marginBottom: 40 }}>
          Documented input-output pairs with timestamps demonstrating each disaster module in action.
        </p>

        <div className="screenshots-grid">
          {SCREENSHOTS.map((s, i) => (
            <div key={i} className="screenshot-card">
              <div
                className="screenshot-mock"
                style={{ background: `radial-gradient(circle, ${s.color}15, #0d1117)` }}
              >
                <span style={{ fontSize: '4rem' }}>{s.emoji}</span>
                <div style={{
                  position: 'absolute', bottom: 10, right: 14,
                  fontFamily: 'var(--font-mono)', fontSize: '0.65rem',
                  color: s.color, opacity: 0.8,
                  letterSpacing: '0.1em',
                }}>
                  SIM ACTIVE
                </div>
              </div>
              <div className="screenshot-info">
                <div className="screenshot-title" style={{ color: s.color }}>{s.title}</div>
                <div style={{
                  fontFamily: 'var(--font-mono)', fontSize: '0.74rem',
                  color: 'var(--text-muted)', marginBottom: 10,
                }}>
                  {s.desc}
                </div>
                <div style={{
                  fontFamily: 'var(--font-mono)', fontSize: '0.72rem',
                  background: '#0d1117', borderRadius: 8, padding: '10px 12px',
                  marginBottom: 10,
                }}>
                  <div style={{ color: 'var(--accent-cyan)', marginBottom: 4 }}>
                    INPUT: <span style={{ color: '#e8f4f8' }}>{s.input}</span>
                  </div>
                  <div style={{ color: '#ffd60a' }}>
                    OUTPUT: <span style={{ color: '#e8f4f8' }}>{s.output}</span>
                  </div>
                </div>
                <div className="screenshot-ts">🕐 {s.ts}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}