import React, { useRef, useState, useCallback, Suspense, lazy } from 'react';
import { DISASTERS } from '../data/disasters';
import { useLiveData } from '../hooks/useLiveData';

const Globe = lazy(() => import('react-globe.gl'));

const LEGEND = [
  { label: 'Low / Moderate', color: '#00ff88' },
  { label: 'High Risk',      color: '#ffd60a' },
  { label: 'Severe',         color: '#ff6b35' },
  { label: 'Catastrophic',   color: '#ff2d55' },
];

// Static fallback data (shown while APIs load or if they fail)
const FALLBACK_POINTS = {
  earthquake: [
    { lat: 35.6762, lng: 139.6503, severity: 85, name: 'Tokyo, Japan',       note: 'Pacific Ring of Fire', source: 'Static' },
    { lat: 37.7749, lng: -122.419, severity: 72, name: 'San Francisco, USA', note: 'San Andreas Fault',    source: 'Static' },
    { lat: -33.45,  lng: -70.65,   severity: 68, name: 'Santiago, Chile',    note: 'Subduction zone',      source: 'Static' },
    { lat: 28.3949, lng: 84.124,   severity: 78, name: 'Nepal Himalayas',    note: 'India-Eurasia collision',source:'Static' },
    { lat: 38.9637, lng: 35.2433,  severity: 60, name: 'Anatolia, Turkey',   note: 'North Anatolian Fault',source: 'Static' },
    { lat: -8.3405, lng: 115.092,  severity: 65, name: 'Bali, Indonesia',    note: 'Volcanic arc',         source: 'Static' },
  ],
  flood: [
    { lat: 23.685,  lng: 90.356,   severity: 92, name: 'Bangladesh Delta',   note: 'Most flood-prone nation', source: 'Static' },
    { lat: 13.0827, lng: 80.2707,  severity: 70, name: 'Chennai, India',     note: 'Cyclone flood zones',  source: 'Static' },
    { lat: 30.5928, lng: 114.305,  severity: 80, name: 'Wuhan, China',       note: 'Yangtze flood plain',  source: 'Static' },
    { lat: 51.509,  lng: -0.1276,  severity: 45, name: 'London, UK',         note: 'Thames barrier risk',  source: 'Static' },
    { lat: -23.55,  lng: -46.633,  severity: 60, name: 'São Paulo, Brazil',  note: 'Urban flooding',       source: 'Static' },
  ],
  wildfire: [
    { lat: -33.868, lng: 151.209,  severity: 90, name: 'Sydney, Australia',  note: '2019-20 Black Summer', source: 'Static' },
    { lat: 37.3861, lng: -122.083, severity: 85, name: 'California, USA',    note: 'Annual fire corridor', source: 'Static' },
    { lat: -15.795, lng: -47.882,  severity: 70, name: 'Brazil Cerrado',     note: 'Savanna fire season',  source: 'Static' },
    { lat: 52.379,  lng: 104.297,  severity: 62, name: 'Siberia, Russia',    note: 'Boreal forest fires',  source: 'Static' },
  ],
  heatwave: [
    { lat: 28.6139, lng: 77.209,   severity: 88, name: 'Delhi, India',       note: 'Peak 49°C recorded',   source: 'Static' },
    { lat: 33.5731, lng: -7.5898,  severity: 72, name: 'Casablanca, Morocco',note: '2023 N. Africa wave',  source: 'Static' },
    { lat: 48.8566, lng: 2.3522,   severity: 68, name: 'Paris, France',      note: '2003 — 15,000 deaths', source: 'Static' },
    { lat: -25.274, lng: 133.775,  severity: 82, name: 'Central Australia',  note: 'Inland heat record',   source: 'Static' },
  ],
  drought: [
    { lat: 5.1521,  lng: 46.1996,  severity: 94, name: 'Horn of Africa',     note: 'Worst drought in decades', source: 'Static' },
    { lat: -29.0,   lng: 25.0,     severity: 80, name: 'South Africa',       note: 'Cape Town Day Zero',   source: 'Static' },
    { lat: 37.09,   lng: -95.712,  severity: 60, name: 'US Great Plains',    note: 'Ongoing megadrought',  source: 'Static' },
    { lat: -14.235, lng: -51.925,  severity: 70, name: 'Brazil Northeast',   note: 'Sertão drought zone',  source: 'Static' },
  ],
};

function severityToColor(s) {
  if (s >= 75) return '#ff2d55';
  if (s >= 55) return '#ff6b35';
  if (s >= 35) return '#ffd60a';
  return '#00ff88';
}

function GlobeLoader() {
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:520, gap:16 }}>
      <div style={{ width:64, height:64, borderRadius:'50%', border:'3px solid rgba(0,212,255,0.12)', borderTop:'3px solid #00d4ff', animation:'spin-slow 1s linear infinite' }} />
      <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.78rem', letterSpacing:'0.2em', color:'#6b8fa3' }}>
        LOADING GLOBE…
      </span>
    </div>
  );
}

function GlobeInner({ points, onGlobeClick, onPointHover, onPointClick }) {
  const ref = useRef();
  return (
    <Globe
      ref={ref}
      height={520}
      globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
      bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
      backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
      backgroundColor="rgba(0,0,0,0)"
      atmosphereColor="rgba(80,180,255,0.4)"
      atmosphereAltitude={0.22}
      pointsData={points}
      pointLat="lat" pointLng="lng"
      pointAltitude={0.05}
      pointRadius={d => 0.42 + d.severity / 72}
      pointColor={d => severityToColor(d.severity)}
      pointLabel={d => `<div style="font-family:monospace;font-size:11px;background:rgba(1,4,9,0.96);border:1px solid ${severityToColor(d.severity)}55;border-left:3px solid ${severityToColor(d.severity)};padding:10px 14px;border-radius:8px;color:#e8f4f8;pointer-events:none;min-width:200px;box-shadow:0 0 20px ${severityToColor(d.severity)}22">
        <b style="color:${severityToColor(d.severity)};font-size:12px">${d.name}</b><br/>
        <span style="color:#6b8fa3">${d.note}</span><br/>
        <span style="color:#e8f4f8">Severity: </span><b style="color:${severityToColor(d.severity)}">${d.severity}%</b>
        ${d.time ? `<br/><span style="color:#6b8fa3;font-size:10px">🕐 ${d.time}</span>` : ''}
        <br/><span style="color:${d.source==='Static'?'#6b8fa3':'#00ff88'};font-size:10px">${d.source==='Static'?'📌 Reference data':'🔴 LIVE — '+d.source}</span>
      </div>`}
      onPointHover={onPointHover}
      onPointClick={onPointClick}
      onGlobeClick={onGlobeClick}
      ringsData={points.filter(p => p.severity > 58)}
      ringLat="lat" ringLng="lng"
      ringColor={d => `${severityToColor(d.severity)}bb`}
      ringMaxRadius={d => 2.5 + d.severity / 28}
      ringPropagationSpeed={2}
      ringRepeatPeriod={d => 1100 - d.severity * 4}
      labelsData={points.filter(p => p.severity >= 82)}
      labelLat="lat" labelLng="lng"
      labelText="name"
      labelSize={0.48}
      labelColor={() => 'rgba(255,255,255,0.75)'}
      labelDotRadius={0.28}
      labelAltitude={0.055}
    />
  );
}

export default function GlobeSection() {
  const [activeDisaster, setActiveDisaster] = useState('earthquake');
  const [clickedPoint,   setClickedPoint]   = useState(null);
  const [selectedPoint,  setSelectedPoint]  = useState(null);
  const [detailPoint,    setDetailPoint]    = useState(null);

  const { points: livePoints, loading, errors, lastUpdated, liveCount, refetch } = useLiveData();

  // Use live data if available, else fallback
  const basePoints = (livePoints[activeDisaster] || FALLBACK_POINTS[activeDisaster] || []);
  const isLive     = !!livePoints[activeDisaster];
  const allPoints  = clickedPoint ? [...basePoints, clickedPoint] : basePoints;

  const handleGlobeClick = useCallback((coords) => {
    if (!coords) return;
    const d = DISASTERS.find(x => x.id === activeDisaster);
    setClickedPoint({
      lat: coords.lat, lng: coords.lng,
      disaster: activeDisaster, severity: 68,
      name: '📍 Custom Location',
      note: `${d?.name} risk zone`,
      source: 'Custom',
    });
  }, [activeDisaster]);

  const handleTabChange = (id) => {
    setActiveDisaster(id);
    setClickedPoint(null);
    setDetailPoint(null);
    setSelectedPoint(null);
  };

  const activeD = DISASTERS.find(d => d.id === activeDisaster);

  return (
    <section id="globe">
      <div style={{ position:'relative', zIndex:2 }}>
        <p className="section-label">05 · User Interface – Globe</p>
        <h2 className="section-title">
          Interactive <span className="gradient-text">Earth</span>
        </h2>

        {/* Live data status bar */}
        <div style={{
          display:'flex', alignItems:'center', gap:16, flexWrap:'wrap',
          marginBottom:20, padding:'10px 18px',
          background:'rgba(5,12,28,0.8)', borderRadius:10,
          border:'1px solid rgba(0,212,255,0.1)', maxWidth:700,
        }}>
          {loading ? (
            <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.74rem', color:'#6b8fa3', letterSpacing:'0.1em' }}>
              ⏳ Fetching live data…
            </span>
          ) : (
            <>
              <div style={{ display:'flex', alignItems:'center', gap:7 }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background: liveCount > 0 ? '#00ff88' : '#ffd60a', animation:'blink-dot 1.2s ease infinite' }} />
                <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.74rem', color: liveCount > 0 ? '#00ff88' : '#ffd60a', letterSpacing:'0.1em' }}>
                  {liveCount > 0 ? `${liveCount}/5 LIVE APIs ACTIVE` : 'STATIC MODE'}
                </span>
              </div>
              {lastUpdated && (
                <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.7rem', color:'#6b8fa3' }}>
                  Updated {lastUpdated.toLocaleTimeString()}
                </span>
              )}
              {isLive && (
                <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.7rem', color:'#00ff88' }}>
                  {activeDisaster === 'earthquake' ? '🌍 USGS Real Earthquakes' :
                   activeDisaster === 'wildfire'   ? '🔥 NASA EONET Active Fires' :
                   activeDisaster === 'flood'      ? '🌊 NASA EONET Storm Events' :
                   '📡 ReliefWeb Disaster Reports'}
                </span>
              )}
              <button onClick={refetch} style={{
                marginLeft:'auto', fontFamily:'var(--font-mono)', fontSize:'0.7rem',
                padding:'5px 12px', borderRadius:6, background:'transparent',
                border:'1px solid rgba(0,212,255,0.2)', color:'#6b8fa3', cursor:'pointer',
              }}>
                ↺ Refresh
              </button>
            </>
          )}
        </div>

        <p style={{ color:'var(--text-muted)', marginBottom:24, maxWidth:600, fontFamily:'var(--font-body)', fontSize:'0.95rem' }}>
          {isLive
            ? `Showing ${allPoints.length} live events from real-time APIs. Click any marker for details.`
            : 'Showing reference hotspots. Live data loading or unavailable — click Refresh to retry.'}
        </p>

        {/* Disaster filter tabs */}
        <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginBottom:28 }}>
          {DISASTERS.map(d => {
            const hasLive = !!livePoints[d.id];
            return (
              <button key={d.id} onClick={() => handleTabChange(d.id)} style={{
                fontFamily:'var(--font-body)', fontSize:'0.82rem', fontWeight:700,
                letterSpacing:'0.04em', padding:'9px 20px', borderRadius:8,
                border:`1px solid ${d.color}`,
                background: activeDisaster === d.id ? `linear-gradient(135deg,${d.color}dd,${d.color}99)` : 'transparent',
                color: activeDisaster === d.id ? '#010409' : d.color,
                cursor:'pointer', transition:'all 0.22s',
                boxShadow: activeDisaster === d.id ? `0 0 18px ${d.color}44` : 'none',
                position:'relative',
              }}>
                {d.icon} {d.name}
                {hasLive && (
                  <span style={{
                    position:'absolute', top:-5, right:-5,
                    width:9, height:9, borderRadius:'50%',
                    background:'#00ff88',
                    border:'2px solid #010609',
                    animation:'blink-dot 1.5s ease infinite',
                  }} />
                )}
              </button>
            );
          })}
        </div>

        <div className="globe-section">
          {/* Globe */}
          <div className="globe-wrap" style={{ position:'relative' }}>
            <Suspense fallback={<GlobeLoader />}>
              <GlobeInner
                points={allPoints}
                onGlobeClick={handleGlobeClick}
                onPointHover={setSelectedPoint}
                onPointClick={setDetailPoint}
              />
            </Suspense>

            {/* Hover tooltip */}
            {selectedPoint && !detailPoint && (
              <div style={{
                position:'absolute', bottom:20, left:20,
                background:'rgba(1,4,9,0.96)',
                border:`1px solid ${severityToColor(selectedPoint.severity)}44`,
                borderLeft:`3px solid ${severityToColor(selectedPoint.severity)}`,
                borderRadius:10, padding:'12px 16px',
                fontFamily:'var(--font-body)', fontSize:'0.82rem', pointerEvents:'none', maxWidth:250,
              }}>
                <div style={{ color:severityToColor(selectedPoint.severity), fontWeight:700, marginBottom:3 }}>{selectedPoint.name}</div>
                <div style={{ color:'#6b8fa3', marginBottom:4, fontSize:'0.78rem' }}>{selectedPoint.note}</div>
                <div style={{ color:'#e8f4f8' }}>Severity: <b style={{ color:severityToColor(selectedPoint.severity) }}>{selectedPoint.severity}%</b></div>
                {selectedPoint.source !== 'Static' && (
                  <div style={{ color:'#00ff88', fontSize:'0.7rem', marginTop:4 }}>🔴 {selectedPoint.source}</div>
                )}
                <div style={{ color:'#6b8fa3', fontSize:'0.7rem', marginTop:3 }}>Click for full details</div>
              </div>
            )}

            {/* Detail panel */}
            {detailPoint && (
              <div style={{
                position:'absolute', top:16, right:16,
                background:'rgba(1,4,9,0.97)',
                border:`1px solid ${severityToColor(detailPoint.severity)}55`,
                borderTop:`3px solid ${severityToColor(detailPoint.severity)}`,
                borderRadius:12, padding:'18px 20px', maxWidth:230,
                fontFamily:'var(--font-body)', fontSize:'0.82rem',
              }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'start', marginBottom:10 }}>
                  <div style={{ color:severityToColor(detailPoint.severity), fontWeight:700 }}>{detailPoint.name}</div>
                  <button onClick={() => setDetailPoint(null)} style={{ background:'none', border:'none', color:'#6b8fa3', cursor:'pointer', fontSize:'1rem', lineHeight:1 }}>✕</button>
                </div>
                <div style={{ color:'#6b8fa3', marginBottom:10, fontSize:'0.76rem' }}>{detailPoint.note}</div>

                {detailPoint.time && (
                  <div style={{ color:'#6b8fa3', fontSize:'0.72rem', marginBottom:8 }}>🕐 {detailPoint.time}</div>
                )}

                <div style={{ background:`${severityToColor(detailPoint.severity)}11`, border:`1px solid ${severityToColor(detailPoint.severity)}33`, borderRadius:8, padding:'10px 12px', marginBottom:10 }}>
                  <div style={{ color:'#6b8fa3', fontSize:'0.68rem', marginBottom:4, textTransform:'uppercase', letterSpacing:'0.1em' }}>Severity Index</div>
                  <div style={{ fontFamily:'var(--font-display)', fontSize:'1.8rem', fontWeight:900, color:severityToColor(detailPoint.severity) }}>{detailPoint.severity}%</div>
                  <div style={{ height:4, background:'rgba(255,255,255,0.06)', borderRadius:4, marginTop:6 }}>
                    <div style={{ width:`${detailPoint.severity}%`, height:'100%', background:severityToColor(detailPoint.severity), borderRadius:4, transition:'width 0.6s ease' }} />
                  </div>
                </div>

                <div style={{ color:'#6b8fa3', fontSize:'0.7rem', marginBottom:6 }}>
                  📍 {detailPoint.lat?.toFixed(3)}°, {detailPoint.lng?.toFixed(3)}°
                </div>
                <div style={{
                  padding:'6px 10px', background:'rgba(255,255,255,0.03)',
                  borderRadius:6, color: detailPoint.source === 'Static' ? '#6b8fa3' : '#00ff88',
                  fontSize:'0.72rem',
                }}>
                  {detailPoint.source === 'Static' ? '📌 Reference data' : `🔴 LIVE — ${detailPoint.source}`}
                </div>
              </div>
            )}

            {/* Badge */}
            <div style={{
              position:'absolute', top:16, left:16,
              background:'rgba(1,4,9,0.92)', border:`1px solid ${activeD?.color}44`,
              borderRadius:8, padding:'8px 14px',
              fontFamily:'var(--font-mono)', fontSize:'0.72rem', color:activeD?.color,
              letterSpacing:'0.1em',
            }}>
              {activeD?.icon} {allPoints.length} {isLive ? 'LIVE' : 'STATIC'} · {activeDisaster.toUpperCase()}
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div className="glass-card">
              <p className="legend-title">⬤ Severity Legend</p>
              {LEGEND.map((l, i) => (
                <div key={i} className="legend-item">
                  <div className="legend-dot" style={{ background:l.color, boxShadow:`0 0 8px ${l.color}` }} />
                  {l.label}
                </div>
              ))}
              <div style={{ marginTop:14, paddingTop:12, borderTop:'1px solid rgba(255,255,255,0.06)' }}>
                <div className="legend-item" style={{ marginBottom:6 }}>
                  <div style={{ width:9, height:9, borderRadius:'50%', background:'#00ff88', animation:'blink-dot 1.2s ease infinite', flexShrink:0 }} />
                  <span style={{ color:'#00ff88', fontFamily:'var(--font-mono)', fontSize:'0.72rem' }}>Live API data</span>
                </div>
                <div className="legend-item">
                  <div style={{ width:9, height:9, borderRadius:'50%', background:'#6b8fa3', flexShrink:0 }} />
                  <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.72rem' }}>Reference data</span>
                </div>
              </div>
            </div>

            {/* Hotspot list */}
            <div className="glass-card" style={{ flex:1, maxHeight:280, overflowY:'auto' }}>
              <p className="legend-title" style={{ marginBottom:12 }}>
                {activeD?.icon} {activeD?.name} Events
                {isLive && <span style={{ color:'#00ff88', marginLeft:8, fontFamily:'var(--font-mono)', fontSize:'0.65rem' }}>● LIVE</span>}
              </p>
              {allPoints.map((p, i) => (
                <div key={i} onClick={() => setDetailPoint(p)} style={{
                  display:'flex', justifyContent:'space-between', alignItems:'center',
                  fontFamily:'var(--font-body)', fontSize:'0.8rem',
                  padding:'8px 0', borderBottom:'1px solid rgba(255,255,255,0.04)',
                  cursor:'pointer', opacity: detailPoint?.name === p.name ? 1 : 0.72,
                  transition:'opacity 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.opacity='1'}
                onMouseLeave={e => e.currentTarget.style.opacity= detailPoint?.name===p.name?'1':'0.72'}
                >
                  <div style={{ flex:1, overflow:'hidden' }}>
                    <div style={{ color:'#ddeeff', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{p.name}</div>
                    <div style={{ color:'#6b8fa3', fontSize:'0.72rem' }}>{p.source !== 'Static' ? `🔴 ${p.source}` : p.note}</div>
                  </div>
                  <span style={{ color:severityToColor(p.severity), fontWeight:700, fontFamily:'var(--font-display)', fontSize:'0.8rem', flexShrink:0, marginLeft:8 }}>
                    {p.severity}%
                  </span>
                </div>
              ))}
            </div>

            <div className="globe-instructions">
              🖱️ Drag to rotate globe<br />
              🔍 Scroll to zoom<br />
              👆 Click marker for details<br />
              🌍 Click globe to drop custom pin<br />
              🟢 Green dot = live API data
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}