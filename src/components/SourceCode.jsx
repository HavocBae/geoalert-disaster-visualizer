import React, { useState } from 'react';

const SNIPPETS = [
  {
    label: 'Globe Component',
    file: 'GlobeSection.jsx',
    code: `<span class="cmt">// Interactive Globe with react-globe.gl</span>
<span class="kw">import</span> Globe <span class="kw">from</span> <span class="str">'react-globe.gl'</span>;

<span class="kw">function</span> <span class="fn">GlobeSection</span>({ points }) {
  <span class="kw">const</span> globeRef = <span class="fn">useRef</span>();

  <span class="kw">return</span> (
    &lt;<span class="fn">Globe</span>
      ref={globeRef}
      globeImageUrl=<span class="str">"earth-dark.jpg"</span>
      backgroundColor=<span class="str">"rgba(0,0,0,0)"</span>
      atmosphereColor=<span class="str">"rgba(0,200,255,0.15)"</span>
      pointsData={points}
      pointLat=<span class="str">"lat"</span>  pointLng=<span class="str">"lng"</span>
      pointColor={d => <span class="fn">severityToColor</span>(d.severity)}
      pointRadius={d => <span class="num">0.4</span> + d.severity / <span class="num">80</span>}
      onGlobeClick={<span class="fn">handleGlobeClick</span>}
      ringsData={points.<span class="fn">filter</span>(p => p.severity > <span class="num">60</span>)}
      ringMaxRadius={<span class="num">4</span>}
      ringPropagationSpeed={<span class="num">1</span>}
    /&gt;
  );
}`,
  },
  {
    label: 'Earthquake Model',
    file: 'disasters.js',
    code: `<span class="cmt">// Physics-based impact computation</span>
<span class="fn">computeResult</span>: ({ magnitude, depth, population }) => {
  <span class="kw">const</span> base = <span class="fn">Math.pow</span>(<span class="num">10</span>, magnitude - <span class="num">4</span>) / (depth * <span class="num">0.5</span>);
  <span class="kw">const</span> impact = base * (population / <span class="num">1000</span>);
  <span class="kw">const</span> radius = <span class="fn">Math.round</span>(magnitude * <span class="num">80</span>);
  <span class="kw">const</span> casualties = <span class="fn">Math.round</span>(impact * <span class="num">120</span>);
  <span class="kw">const</span> severity = <span class="fn">Math.min</span>(<span class="num">100</span>,
    <span class="fn">Math.round</span>((magnitude / <span class="num">9.5</span>) * <span class="num">100</span>)
  );
  <span class="kw">return</span> { severity, radius, casualties,
    label: severity > <span class="num">70</span> ? <span class="str">'CATASTROPHIC'</span>
         : severity > <span class="num">40</span> ? <span class="str">'SEVERE'</span> : <span class="str">'MODERATE'</span>
  };
}`,
  },
  {
    label: 'Weather Alerts',
    file: 'WeatherDashboard.jsx',
    code: `<span class="kw">function</span> <span class="fn">getAlerts</span>(data) {
  <span class="kw">const</span> alerts = [];
  <span class="kw">if</span> (data.main.temp > <span class="num">40</span>)
    alerts.<span class="fn">push</span>({
      level: <span class="str">'danger'</span>,
      msg: <span class="str">'🌡️ Extreme heat — heatwave possible'</span>
    });
  <span class="kw">if</span> (data.main.humidity > <span class="num">85</span>)
    alerts.<span class="fn">push</span>({
      level: <span class="str">'warn'</span>,
      msg: <span class="str">'💧 High humidity — flood risk elevated'</span>
    });
  <span class="kw">if</span> (data.wind.speed > <span class="num">15</span>)
    alerts.<span class="fn">push</span>({
      level: <span class="str">'danger'</span>,
      msg: <span class="str">'💨 Strong winds — cyclone risk'</span>
    });
  <span class="kw">return</span> alerts.length ? alerts
    : [{ level: <span class="str">'safe'</span>, msg: <span class="str">'✅ All clear'</span> }];
}`,
  },
  {
    label: 'Star Field Canvas',
    file: 'StarField.jsx',
    code: `<span class="kw">function</span> <span class="fn">draw</span>(t) {
  ctx.<span class="fn">clearRect</span>(<span class="num">0</span>, <span class="num">0</span>, W, H);
  stars.<span class="fn">forEach</span>(s => {
    <span class="kw">const</span> a = <span class="num">0.2</span> + <span class="num">0.55</span> * (
      <span class="num">0.5</span> + <span class="num">0.5</span> * <span class="fn">Math.sin</span>(t * s.speed + s.phase)
    );
    ctx.<span class="fn">beginPath</span>();
    ctx.<span class="fn">arc</span>(s.x, s.y, s.r, <span class="num">0</span>, Math.PI * <span class="num">2</span>);
    ctx.fillStyle = <span class="str">\`rgba(200,230,255,\${a})\`</span>;
    ctx.<span class="fn">fill</span>();
  });
  animId = <span class="fn">requestAnimationFrame</span>(draw);
}`,
  },
];

export default function SourceCode() {
  const [active, setActive] = useState(0);

  return (
    <section id="code">
      <div style={{ position: 'relative', zIndex: 2 }}>
        <p className="section-label">07 · Source Code</p>
        <h2 className="section-title">
          Code <span className="gradient-text">highlights</span>
        </h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: 560, marginBottom: 32 }}>
          Key implementation snippets — from the globe integration to the scientific
          disaster computation models and live weather alert logic.
        </p>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 24 }}>
          {SNIPPETS.map((s, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                letterSpacing: '0.08em',
                padding: '9px 18px',
                borderRadius: 8,
                border: '1px solid',
                borderColor: active === i ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)',
                background: active === i ? 'rgba(0,212,255,0.1)' : 'transparent',
                color: active === i ? 'var(--accent-cyan)' : 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="code-block">
          <span className="code-file-tag">{SNIPPETS[active].file}</span>
          <pre
            style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
            dangerouslySetInnerHTML={{ __html: SNIPPETS[active].code }}
          />
        </div>

        <div className="glass-card" style={{ marginTop: 28 }}>
          <p className="section-label" style={{ marginBottom: 12 }}>Installation Commands</p>
          <div className="code-block" style={{ marginTop: 0 }}>
            <pre style={{ margin: 0 }}>{`# Bootstrap React app
npx create-react-app disaster-dashboard
cd disaster-dashboard

# Install dependencies
npm install react-globe.gl three

# Optional: animation library
npm install framer-motion

# Start dev server
npm start`}</pre>
          </div>
        </div>
      </div>
    </section>
  );
}