import React, { useState, useEffect, useRef, useMemo } from 'react';
import { DISASTERS } from '../data/disasters';
import { fetchOpenMeteo, FORECAST_CITIES } from '../hooks/useLiveData';

// ── Static fallback timeline patterns ────────────────────────────────────────
function staticTimeline(disasterId, baseRisk) {
  const patterns = {
    earthquake: [0, -5,  5, 15,-10,-20,-30],
    flood:      [0, 10, 18, 30, 25, 15,  5],
    wildfire:   [0,  8, 20, 35, 40, 30, 15],
    heatwave:   [0,  5, 12, 20, 28, 30, 20],
    drought:    [0,  2,  4,  6,  8, 10, 12],
  };
  const HOURS = [0, 6, 12, 24, 36, 48, 72];
  return HOURS.map((h, i) => ({
    hour: h, label: h === 0 ? 'Now' : `+${h}h`,
    risk: Math.min(100, Math.max(5, baseRisk + (patterns[disasterId]?.[i] || 0))),
    temp: null, precipProb: null,
  }));
}

// ── Static world alerts — each tagged with a `country` field ─────────────────
const STATIC_ALERTS = [
  { region: 'Bay of Bengal',        country: 'India',       disaster: 'flood',      risk: 78, trend: '↑', note: 'Cyclonic depression forming' },
  { region: 'California, USA',      country: 'USA',         disaster: 'wildfire',   risk: 85, trend: '↑', note: 'Red flag warning issued' },
  { region: 'Delhi NCR, India',     country: 'India',       disaster: 'heatwave',   risk: 72, trend: '→', note: '44°C forecast tomorrow' },
  { region: 'Atacama, Chile',       country: 'Chile',       disaster: 'drought',    risk: 90, trend: '↑', note: '36 months below normal rain' },
  { region: 'Japan - Nankai',       country: 'Japan',       disaster: 'earthquake', risk: 55, trend: '→', note: 'Seismic cluster detected' },
  { region: 'Bangladesh coast',     country: 'Bangladesh',  disaster: 'flood',      risk: 88, trend: '↑', note: 'Monsoon surge + storm tide' },
  { region: 'Chennai, India',       country: 'India',       disaster: 'flood',      risk: 65, trend: '↑', note: 'NE monsoon intensifying' },
  { region: 'Mumbai, India',        country: 'India',       disaster: 'flood',      risk: 70, trend: '↑', note: 'Heavy rainfall alert issued' },
  { region: 'Rajasthan, India',     country: 'India',       disaster: 'heatwave',   risk: 80, trend: '↑', note: 'Extreme heat — 48°C possible' },
  { region: 'Uttarakhand, India',   country: 'India',       disaster: 'earthquake', risk: 58, trend: '→', note: 'Himalayan seismic zone activity' },
  { region: 'Odisha coast, India',  country: 'India',       disaster: 'flood',      risk: 74, trend: '↑', note: 'Cyclone landfall risk — 48h' },
  { region: 'Gujarat, India',       country: 'India',       disaster: 'drought',    risk: 62, trend: '→', note: 'Below-normal monsoon deficit' },
  { region: 'Horn of Africa',       country: 'Somalia',     disaster: 'drought',    risk: 94, trend: '↑', note: 'Exceptional drought — 4th year' },
  { region: 'Siberia, Russia',      country: 'Russia',      disaster: 'wildfire',   risk: 65, trend: '↓', note: 'Rain reducing fire spread' },
  { region: 'Cape Town, SA',        country: 'South Africa',disaster: 'drought',    risk: 60, trend: '→', note: 'Reservoir at 42% capacity' },
  { region: 'Sydney, Australia',    country: 'Australia',   disaster: 'wildfire',   risk: 72, trend: '↑', note: 'El Niño fire season risk' },
  { region: 'Turkey - Aegean',      country: 'Turkey',      disaster: 'earthquake', risk: 68, trend: '→', note: 'Active fault zone monitoring' },
  { region: 'Philippines - Luzon',  country: 'Philippines', disaster: 'flood',      risk: 76, trend: '↑', note: 'Typhoon season — elevated risk' },
  { region: 'Pakistan - Punjab',    country: 'Pakistan',    disaster: 'drought',    risk: 66, trend: '→', note: 'Crop failure risk rising' },
  { region: 'Brazil - Amazon',      country: 'Brazil',      disaster: 'wildfire',   risk: 71, trend: '↑', note: 'Deforestation + dry season' },
];

// ── All unique countries for the filter dropdown ──────────────────────────────
const ALL_COUNTRIES = [...new Set(STATIC_ALERTS.map(a => a.country))].sort();

// ── Sub-components ────────────────────────────────────────────────────────────
function RiskBar({ risk, color }) {
  const [w, setW] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setW(risk), 300);
    return () => clearTimeout(t);
  }, [risk]);
  return (
    <div style={{ height:5, background:'rgba(255,255,255,0.06)', borderRadius:6, overflow:'hidden', marginTop:6 }}>
      <div style={{
        height:'100%', width:`${w}%`, borderRadius:6,
        background:`linear-gradient(90deg,${color}88,${color})`,
        transition:'width 1s ease', boxShadow:`0 0 6px ${color}55`,
      }} />
    </div>
  );
}

function MiniSparkline({ points, color, width=120, height=36 }) {
  if (!points || points.length < 2) return null;
  const vals = points.map(p => p.risk);
  const min = Math.min(...vals) - 4, max = Math.max(...vals) + 4;
  const sx = width / (points.length - 1), sy = height / (max - min);
  const pathD = points.map((p, i) =>
    `${i===0?'M':'L'}${(i*sx).toFixed(1)},${(height-(p.risk-min)*sy).toFixed(1)}`
  ).join(' ');
  const areaD = pathD + ` L${(points.length-1)*sx},${height} L0,${height} Z`;
  const last = points[points.length-1];
  const lx = (points.length-1)*sx, ly = height-(last.risk-min)*sy;
  const gid = `sg${color.replace(/[^a-z0-9]/gi,'')}`;
  return (
    <svg width={width} height={height} style={{ overflow:'visible' }}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#${gid})`} />
      <path d={pathD} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={lx} cy={ly} r="3" fill={color} />
    </svg>
  );
}

// ── Country Search Filter Component ──────────────────────────────────────────
function CountryFilter({ value, onChange, allCountries, resultCount }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const suggestions = query.trim()
    ? allCountries.filter(c => c.toLowerCase().includes(query.toLowerCase()))
    : allCountries;

  const handleSelect = (country) => {
    onChange(country);
    setQuery('');
    setOpen(false);
  };

  const handleClear = () => {
    onChange('all');
    setQuery('');
    setOpen(false);
  };

  const isFiltered = value !== 'all';

  return (
    <div ref={ref} style={{ position:'relative', minWidth:220 }}>
      {/* Search input */}
      <div style={{
        display:'flex', alignItems:'center', gap:10,
        background: isFiltered ? 'rgba(0,212,255,0.08)' : 'rgba(255,255,255,0.04)',
        border: `1px solid ${isFiltered ? 'rgba(0,212,255,0.4)' : 'rgba(255,255,255,0.1)'}`,
        borderRadius:10, padding:'9px 14px',
        transition:'all 0.2s', cursor:'text',
      }}
        onClick={() => setOpen(true)}
      >
        <span style={{ fontSize:'1rem', flexShrink:0 }}>
          {isFiltered ? '📍' : '🌐'}
        </span>
        <input
          value={open ? query : (isFiltered ? value : '')}
          onChange={e => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder={isFiltered ? value : 'Filter by country…'}
          style={{
            background:'none', border:'none', outline:'none',
            color:'var(--text-primary)', fontFamily:'var(--font-body)',
            fontSize:'0.88rem', fontWeight: isFiltered ? 600 : 400,
            width:'100%', cursor:'text',
          }}
        />
        {isFiltered && (
          <button
            onClick={e => { e.stopPropagation(); handleClear(); }}
            style={{
              background:'none', border:'none', color:'#6b8fa3',
              cursor:'pointer', fontSize:'1rem', padding:0, lineHeight:1,
              flexShrink:0,
            }}
            title="Clear filter"
          >✕</button>
        )}
        <span style={{ color:'#6b8fa3', fontSize:'0.75rem', flexShrink:0 }}>
          {isFiltered ? `${resultCount} results` : '▾'}
        </span>
      </div>

      {/* Dropdown */}
      {open && (
        <div style={{
          position:'absolute', top:'calc(100% + 6px)', left:0, right:0,
          background:'rgba(4,10,28,0.98)',
          border:'1px solid rgba(0,212,255,0.2)',
          borderRadius:10, zIndex:100,
          maxHeight:260, overflowY:'auto',
          boxShadow:'0 16px 40px rgba(0,0,0,0.6)',
          backdropFilter:'blur(20px)',
        }}>
          {/* "All countries" option */}
          <div
            onClick={handleClear}
            style={{
              padding:'10px 16px', cursor:'pointer',
              fontFamily:'var(--font-body)', fontSize:'0.85rem',
              color: value === 'all' ? 'var(--accent-cyan)' : 'var(--text-muted)',
              background: value === 'all' ? 'rgba(0,212,255,0.08)' : 'transparent',
              borderBottom:'1px solid rgba(255,255,255,0.05)',
              display:'flex', alignItems:'center', gap:10,
              transition:'background 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background='rgba(0,212,255,0.06)'}
            onMouseLeave={e => e.currentTarget.style.background= value==='all'?'rgba(0,212,255,0.08)':'transparent'}
          >
            <span>🌐</span> All Countries
            {value === 'all' && <span style={{ marginLeft:'auto', color:'var(--accent-cyan)', fontSize:'0.8rem' }}>✓</span>}
          </div>

          {suggestions.length === 0 ? (
            <div style={{ padding:'16px', fontFamily:'var(--font-mono)', fontSize:'0.78rem', color:'#6b8fa3', textAlign:'center' }}>
              No match for "{query}"
            </div>
          ) : (
            suggestions.map((country, i) => {
              const count = STATIC_ALERTS.filter(a => a.country === country).length;
              const isActive = value === country;
              return (
                <div
                  key={i}
                  onClick={() => handleSelect(country)}
                  style={{
                    padding:'10px 16px', cursor:'pointer',
                    fontFamily:'var(--font-body)', fontSize:'0.85rem',
                    color: isActive ? 'var(--accent-cyan)' : 'var(--text-primary)',
                    background: isActive ? 'rgba(0,212,255,0.08)' : 'transparent',
                    borderBottom:'1px solid rgba(255,255,255,0.03)',
                    display:'flex', alignItems:'center', gap:10,
                    transition:'background 0.15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background='rgba(0,212,255,0.06)'}
                  onMouseLeave={e => e.currentTarget.style.background= isActive?'rgba(0,212,255,0.08)':'transparent'}
                >
                  <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.75rem', color:'#6b8fa3', minWidth:18 }}>{i+1}.</span>
                  {country}
                  <span style={{
                    marginLeft:'auto', fontFamily:'var(--font-mono)', fontSize:'0.7rem',
                    color:'#6b8fa3', background:'rgba(255,255,255,0.06)',
                    padding:'2px 8px', borderRadius:20,
                  }}>{count} alerts</span>
                  {isActive && <span style={{ color:'var(--accent-cyan)', fontSize:'0.8rem' }}>✓</span>}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function RiskTimeline() {
  const [forecasts,   setForecasts]  = useState([]);
  const [liveAlerts,  setLiveAlerts] = useState([]);
  const [selected,    setSelected]   = useState(null);
  const [tickIdx,     setTickIdx]    = useState(0);
  const [paused,      setPaused]     = useState(false);
  const [filterD,     setFilterD]    = useState('all');       // disaster type filter
  const [filterCountry, setFilterCountry] = useState('all'); // ← NEW country filter
  const [apiStatus,   setApiStatus]  = useState('loading');
  const tickRef = useRef();

  // Fetch Open-Meteo live forecasts
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const results = await Promise.allSettled(
          FORECAST_CITIES.map(city =>
            fetchOpenMeteo(city).then(tl => ({ city: city.name, timeline: tl }))
          )
        );
        if (cancelled) return;
        const ok = results.filter(r => r.status === 'fulfilled').map(r => r.value);
        if (ok.length > 0) {
          setForecasts(ok);
          const alerts = ok.map(f => {
            const now  = f.timeline[0];
            const peak = Math.max(...f.timeline.map(t => t.risk));
            const trend = peak > now.risk ? '↑' : peak < now.risk ? '↓' : '→';
            const disaster = now.heatRisk >= now.floodRisk ? 'heatwave' : 'flood';
            // Derive country from city name (e.g. "Delhi, India" → "India")
            const parts   = f.city.split(', ');
            const country = parts[parts.length - 1] || 'Unknown';
            return {
              region: f.city, country, disaster,
              risk: now.risk, trend,
              note: `${now.temp}°C · Precip ${now.precipProb}% · Wind ${now.windSpeed} km/h`,
              timeline: f.timeline,
              isLive: true,
            };
          });
          setLiveAlerts(alerts);
          setApiStatus('live');
        } else {
          setApiStatus('static');
        }
      } catch {
        if (!cancelled) setApiStatus('static');
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  // Combine live + static alerts
  const displayAlerts = useMemo(() =>
    liveAlerts.length > 0
      ? [...liveAlerts, ...STATIC_ALERTS]
      : STATIC_ALERTS,
  [liveAlerts]);

  // Build dynamic country list (live cities + static countries)
  const allCountries = useMemo(() => {
    const set = new Set(displayAlerts.map(a => a.country).filter(Boolean));
    return [...set].sort();
  }, [displayAlerts]);

  // Apply both filters
  const filtered = useMemo(() => {
    let result = displayAlerts;
    if (filterD !== 'all')       result = result.filter(a => a.disaster === filterD);
    if (filterCountry !== 'all') result = result.filter(a =>
      a.country?.toLowerCase().includes(filterCountry.toLowerCase())
    );
    return result;
  }, [displayAlerts, filterD, filterCountry]);

  // Auto-ticker
  useEffect(() => {
    clearInterval(tickRef.current);
    if (paused || filtered.length === 0) return;
    tickRef.current = setInterval(
      () => setTickIdx(i => (i + 1) % filtered.length),
      3200
    );
    return () => clearInterval(tickRef.current);
  }, [paused, filtered.length]);

  // Reset tickIdx when filters change
  useEffect(() => { setTickIdx(0); }, [filterD, filterCountry]);

  const safeIdx    = tickIdx % Math.max(1, filtered.length);
  const activeAlert = filtered[safeIdx] || displayAlerts[0];
  const activeD     = activeAlert ? DISASTERS.find(d => d.id === activeAlert.disaster) : null;

  const rc = r => r >= 80 ? '#ff2d55' : r >= 60 ? '#ff6b35' : r >= 40 ? '#ffd60a' : '#00ff88';
  const tc = t => t === '↑' ? '#ff2d55' : t === '↓' ? '#00ff88' : '#ffd60a';

  const isCountryFiltered = filterCountry !== 'all';

  return (
    <section id="timeline">
      <div style={{ position:'relative', zIndex:2 }}>
        <p className="section-label">05c · Unique Feature</p>
        <h2 className="section-title">
          72-Hour Risk <span className="gradient-text">Timeline</span>
        </h2>

        {/* API status badge */}
        <div style={{
          display:'inline-flex', alignItems:'center', gap:10, marginBottom:28,
          padding:'8px 16px', borderRadius:8,
          background: apiStatus==='live' ? 'rgba(0,255,136,0.07)' : apiStatus==='loading' ? 'rgba(0,212,255,0.06)' : 'rgba(255,214,10,0.07)',
          border:`1px solid ${apiStatus==='live' ? 'rgba(0,255,136,0.3)' : apiStatus==='loading' ? 'rgba(0,212,255,0.2)' : 'rgba(255,214,10,0.3)'}`,
        }}>
          <div style={{ width:8, height:8, borderRadius:'50%',
            background: apiStatus==='live'?'#00ff88':apiStatus==='loading'?'#00d4ff':'#ffd60a',
            animation:'blink-dot 1.2s ease infinite' }} />
          <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.74rem', letterSpacing:'0.12em',
            color: apiStatus==='live'?'#00ff88':apiStatus==='loading'?'#00d4ff':'#ffd60a' }}>
            {apiStatus==='live'    ? `LIVE — Open-Meteo · ${forecasts.length} cities` :
             apiStatus==='loading' ? 'CONNECTING TO OPEN-METEO API…' :
             'STATIC MODE — API unavailable'}
          </span>
        </div>

        <p style={{ color:'var(--text-muted)', maxWidth:620, marginBottom:32, fontFamily:'var(--font-body)' }}>
          Real 72-hour predictive risk trajectories per location. Use the filters below to narrow down
          by disaster type or zoom into a specific country.
        </p>

        {/* Live ticker */}
        {activeAlert && (
          <div style={{
            background:'rgba(4,10,28,0.9)', border:'1px solid rgba(0,212,255,0.12)',
            borderRadius:12, padding:'14px 22px',
            display:'flex', alignItems:'center', gap:18, marginBottom:32, flexWrap:'wrap',
          }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, flexShrink:0 }}>
              <div style={{ width:8, height:8, borderRadius:'50%', background:'#ff2d55', animation:'blink-dot 1s ease infinite' }} />
              <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.7rem', letterSpacing:'0.2em', color:'#ff2d55' }}>
                {activeAlert.isLive ? 'LIVE FORECAST' : 'ACTIVE THREATS'}
              </span>
            </div>
            <div style={{ flex:1, fontFamily:'var(--font-body)', fontSize:'0.88rem', color:'#e8f4f8', display:'flex', gap:14, alignItems:'center', flexWrap:'wrap' }}>
              <span style={{ color:activeD?.color }}>{activeD?.icon}</span>
              <b style={{ color:rc(activeAlert.risk) }}>{activeAlert.region}</b>
              <span style={{ color:'#6b8fa3', fontSize:'0.82rem' }}>{activeAlert.note}</span>
              <span style={{ fontFamily:'var(--font-display)', fontWeight:700, color:rc(activeAlert.risk) }}>
                {activeAlert.trend} {activeAlert.risk}%
              </span>
            </div>
            <button onClick={() => setPaused(p=>!p)} style={{
              fontFamily:'var(--font-mono)', fontSize:'0.7rem', letterSpacing:'0.1em',
              padding:'6px 14px', borderRadius:6, border:'1px solid rgba(255,255,255,0.1)',
              background:'transparent', color:'#6b8fa3', cursor:'pointer',
            }}>{paused ? '▶ RESUME' : '⏸ PAUSE'}</button>
          </div>
        )}

        {/* ── FILTER ROW ── */}
        <div style={{
          display:'flex', gap:14, flexWrap:'wrap', alignItems:'center',
          marginBottom:28, padding:'16px 20px',
          background:'rgba(5,12,28,0.8)',
          border:'1px solid rgba(0,212,255,0.1)',
          borderRadius:14,
        }}>

          {/* Country search filter */}
          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
            <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.66rem', letterSpacing:'0.15em', color:'#6b8fa3', textTransform:'uppercase' }}>
              Country / Region
            </span>
            <CountryFilter
              value={filterCountry}
              onChange={setFilterCountry}
              allCountries={allCountries}
              resultCount={filtered.length}
            />
          </div>

          {/* Divider */}
          <div style={{ width:1, height:48, background:'rgba(255,255,255,0.07)', flexShrink:0 }} />

          {/* Disaster type filter */}
          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
            <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.66rem', letterSpacing:'0.15em', color:'#6b8fa3', textTransform:'uppercase' }}>
              Disaster Type
            </span>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              {[{ id:'all', icon:'🌐', name:'All', color:'var(--accent-cyan)' }, ...DISASTERS].map(d => (
                <button key={d.id} onClick={() => setFilterD(d.id)} style={{
                  fontFamily:'var(--font-body)', fontSize:'0.8rem', fontWeight:600,
                  padding:'7px 14px', borderRadius:7,
                  border:`1px solid ${filterD===d.id ? (d.color||'var(--accent-cyan)') : 'rgba(255,255,255,0.08)'}`,
                  background: filterD===d.id ? `${d.color||'var(--accent-cyan)'}18` : 'transparent',
                  color: filterD===d.id ? (d.color||'var(--accent-cyan)') : '#6b8fa3',
                  cursor:'pointer', transition:'all 0.2s',
                }}>
                  {d.icon} {d.name}
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div style={{ width:1, height:48, background:'rgba(255,255,255,0.07)', flexShrink:0 }} />

          {/* Results summary + clear all */}
          <div style={{ display:'flex', flexDirection:'column', gap:6, marginLeft:'auto' }}>
            <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.66rem', letterSpacing:'0.15em', color:'#6b8fa3', textTransform:'uppercase' }}>
              Showing
            </span>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <span style={{
                fontFamily:'var(--font-display)', fontSize:'1.4rem', fontWeight:900,
                color: filtered.length === 0 ? '#ff2d55' : 'var(--accent-cyan)',
              }}>{filtered.length}</span>
              <span style={{ fontFamily:'var(--font-body)', fontSize:'0.82rem', color:'#6b8fa3' }}>
                of {displayAlerts.length} alerts
              </span>
              {(filterD !== 'all' || filterCountry !== 'all') && (
                <button
                  onClick={() => { setFilterD('all'); setFilterCountry('all'); }}
                  style={{
                    fontFamily:'var(--font-mono)', fontSize:'0.7rem', letterSpacing:'0.08em',
                    padding:'5px 12px', borderRadius:6,
                    border:'1px solid rgba(255,45,85,0.3)',
                    background:'rgba(255,45,85,0.07)', color:'#ff6b35',
                    cursor:'pointer', transition:'all 0.2s',
                  }}
                >
                  ✕ Clear all
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Active filter chips */}
        {(filterD !== 'all' || isCountryFiltered) && (
          <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginBottom:20 }}>
            <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.72rem', color:'#6b8fa3', alignSelf:'center' }}>
              Active filters:
            </span>
            {isCountryFiltered && (
              <div style={{
                display:'flex', alignItems:'center', gap:8,
                padding:'5px 12px', borderRadius:20,
                background:'rgba(0,212,255,0.1)', border:'1px solid rgba(0,212,255,0.3)',
                fontFamily:'var(--font-body)', fontSize:'0.8rem', color:'var(--accent-cyan)',
              }}>
                📍 {filterCountry}
                <button onClick={() => setFilterCountry('all')} style={{ background:'none', border:'none', color:'var(--accent-cyan)', cursor:'pointer', padding:0, lineHeight:1, fontSize:'0.85rem' }}>✕</button>
              </div>
            )}
            {filterD !== 'all' && (() => {
              const d = DISASTERS.find(x => x.id === filterD);
              return (
                <div style={{
                  display:'flex', alignItems:'center', gap:8,
                  padding:'5px 12px', borderRadius:20,
                  background:`${d?.color}18`, border:`1px solid ${d?.color}44`,
                  fontFamily:'var(--font-body)', fontSize:'0.8rem', color:d?.color,
                }}>
                  {d?.icon} {d?.name}
                  <button onClick={() => setFilterD('all')} style={{ background:'none', border:'none', color:d?.color, cursor:'pointer', padding:0, lineHeight:1, fontSize:'0.85rem' }}>✕</button>
                </div>
              );
            })()}
          </div>
        )}

        {/* Empty state */}
        {filtered.length === 0 && (
          <div style={{
            textAlign:'center', padding:'60px 20px',
            border:'1px dashed rgba(255,255,255,0.08)', borderRadius:16,
            marginBottom:32,
          }}>
            <div style={{ fontSize:'3rem', marginBottom:16 }}>🔍</div>
            <div style={{ fontFamily:'var(--font-display)', fontSize:'1rem', color:'#6b8fa3', marginBottom:8 }}>
              No alerts found
            </div>
            <div style={{ fontFamily:'var(--font-body)', fontSize:'0.88rem', color:'#6b8fa3', marginBottom:20 }}>
              No {filterD !== 'all' ? filterD : 'disaster'} alerts for{' '}
              <b style={{ color:'var(--accent-cyan)' }}>{filterCountry}</b>
              {' '}in the current dataset.
            </div>
            <button
              onClick={() => { setFilterD('all'); setFilterCountry('all'); }}
              style={{
                fontFamily:'var(--font-body)', fontSize:'0.88rem', fontWeight:600,
                padding:'10px 24px', borderRadius:8,
                border:'1px solid rgba(0,212,255,0.3)', background:'rgba(0,212,255,0.08)',
                color:'var(--accent-cyan)', cursor:'pointer',
              }}
            >
              Clear all filters
            </button>
          </div>
        )}

        {/* Alert cards grid */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:16, marginBottom:32 }}>
          {filtered.map((alert, i) => {
            const disaster = DISASTERS.find(d => d.id === alert.disaster);
            const tl    = alert.timeline || staticTimeline(alert.disaster, alert.risk);
            const isSel = selected?.region === alert.region;
            const color = rc(alert.risk);
            return (
              <div key={i}
                onClick={() => setSelected(isSel ? null : { ...alert, timeline: tl })}
                style={{
                  borderRadius:14, padding:'18px 20px',
                  background: isSel ? `linear-gradient(135deg,${color}0a,rgba(8,16,36,0.92))` : 'rgba(8,16,36,0.72)',
                  border:`1px solid ${isSel ? color+'44' : 'rgba(0,212,255,0.09)'}`,
                  borderLeft:`3px solid ${color}`,
                  cursor:'pointer', transition:'all 0.22s', backdropFilter:'blur(12px)',
                }}
              >
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
                  <div style={{ flex:1, overflow:'hidden', paddingRight:10 }}>
                    <div style={{ fontFamily:'var(--font-body)', fontWeight:700, color:'#ddeeff', marginBottom:2, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                      {alert.region}
                    </div>
                    <div style={{ fontFamily:'var(--font-mono)', fontSize:'0.7rem', color:'#6b8fa3', display:'flex', gap:8, flexWrap:'wrap' }}>
                      <span>{disaster?.icon} {disaster?.name}</span>
                      {alert.country && (
                        <span
                          style={{ color:'var(--accent-cyan)', cursor:'pointer', textDecoration:'underline', textDecorationStyle:'dotted' }}
                          onClick={e => { e.stopPropagation(); setFilterCountry(alert.country); }}
                          title={`Filter by ${alert.country}`}
                        >
                          📍 {alert.country}
                        </span>
                      )}
                      {alert.isLive && <span style={{ color:'#00ff88' }}>● LIVE</span>}
                    </div>
                  </div>
                  <div style={{ textAlign:'right', flexShrink:0 }}>
                    <div style={{ fontFamily:'var(--font-display)', fontSize:'1.4rem', fontWeight:900, color, lineHeight:1 }}>{alert.risk}%</div>
                    <div style={{ fontFamily:'var(--font-mono)', fontSize:'0.82rem', color:tc(alert.trend) }}>{alert.trend}</div>
                  </div>
                </div>

                <div style={{ fontFamily:'var(--font-body)', fontSize:'0.8rem', color:'#6b8fa3', marginBottom:10 }}>{alert.note}</div>
                <RiskBar risk={alert.risk} color={color} />

                <div style={{ marginTop:12, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <MiniSparkline points={tl} color={color} width={110} height={30} />
                  <div style={{ fontFamily:'var(--font-mono)', fontSize:'0.68rem', color:'#6b8fa3', textAlign:'right' }}>
                    72h forecast<br />
                    <span style={{ color }}>
                      {tl[tl.length-1].risk > alert.risk ? '↑ escalating' :
                       tl[tl.length-1].risk < alert.risk ? '↓ receding' : '→ stable'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Expanded detail panel */}
        {selected && (() => {
          const disaster = DISASTERS.find(d => d.id === selected.disaster);
          const color = rc(selected.risk);
          const tl = selected.timeline;
          return (
            <div className="glass-card" style={{ borderColor:`${color}44`, borderTop:`3px solid ${color}`, animation:'fadeUp 0.35s ease both' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22 }}>
                <div>
                  <div style={{ fontFamily:'var(--font-display)', fontSize:'1.05rem', fontWeight:700, color }}>
                    {selected.region} — 72h Risk Trajectory
                  </div>
                  <div style={{ fontFamily:'var(--font-body)', fontSize:'0.82rem', color:'#6b8fa3', marginTop:4 }}>
                    {disaster?.icon} {disaster?.name}
                    {selected.country && <span style={{ color:'var(--accent-cyan)', marginLeft:8 }}>📍 {selected.country}</span>}
                    {selected.isLive && <span style={{ color:'#00ff88', marginLeft:8, fontFamily:'var(--font-mono)', fontSize:'0.7rem' }}>● Open-Meteo Live</span>}
                  </div>
                </div>
                <button onClick={() => setSelected(null)} style={{ background:'none', border:'1px solid rgba(255,255,255,0.1)', color:'#6b8fa3', cursor:'pointer', padding:'6px 12px', borderRadius:6, fontFamily:'var(--font-body)', fontSize:'0.82rem' }}>
                  ✕ Close
                </button>
              </div>

              {/* Bar chart */}
              <div style={{ display:'flex', gap:10, alignItems:'flex-end', height:120, marginBottom:14 }}>
                {tl.map((pt, i) => {
                  const pc = rc(pt.risk);
                  return (
                    <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'flex-end', gap:4 }}>
                      <div style={{ fontFamily:'var(--font-display)', fontSize:'0.7rem', fontWeight:700, color:pc }}>{pt.risk}%</div>
                      {pt.temp != null && <div style={{ fontFamily:'var(--font-mono)', fontSize:'0.58rem', color:'#6b8fa3' }}>{pt.temp}°</div>}
                      <div style={{
                        width:'100%', height:`${pt.risk}%`,
                        background:`linear-gradient(180deg,${pc},${pc}55)`,
                        borderRadius:'4px 4px 0 0', boxShadow:`0 0 10px ${pc}44`,
                        minHeight:4, transition:'height 0.8s ease',
                      }} />
                      <div style={{ fontFamily:'var(--font-mono)', fontSize:'0.6rem', color:i===0?color:'#6b8fa3', fontWeight:i===0?700:400 }}>{pt.label}</div>
                    </div>
                  );
                })}
              </div>

              {/* Live weather details */}
              {selected.isLive && tl[0].precipProb != null && (
                <div style={{ display:'flex', gap:12, marginBottom:18, flexWrap:'wrap' }}>
                  {[
                    { label:'Temperature', val:`${tl[0].temp}°C`,         color:'#ff6b35' },
                    { label:'Precip Prob', val:`${tl[0].precipProb}%`,    color:'#48cae4' },
                    { label:'Wind Speed',  val:`${tl[0].windSpeed} km/h`, color:'#c77dff' },
                    { label:'Humidity',    val:tl[0].humidity ? `${tl[0].humidity}%` : '—', color:'#ffd60a' },
                  ].map((s, i) => (
                    <div key={i} style={{ flex:'1 1 120px', background:'rgba(255,255,255,0.03)', borderRadius:10, padding:'10px 14px' }}>
                      <div style={{ fontFamily:'var(--font-mono)', fontSize:'0.66rem', color:'#6b8fa3', marginBottom:4, textTransform:'uppercase', letterSpacing:'0.1em' }}>{s.label}</div>
                      <div style={{ fontFamily:'var(--font-display)', fontSize:'1.15rem', fontWeight:800, color:s.color }}>{s.val}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* Summary stats */}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))', gap:10 }}>
                {[
                  { label:'Current Risk', val:`${selected.risk}%`,                              color },
                  { label:'Peak (72h)',   val:`${Math.max(...tl.map(p=>p.risk))}%`,              color:'#ff6b35' },
                  { label:'72h End',     val:`${tl[tl.length-1].risk}%`,                         color:'#ffd60a' },
                  { label:'Trend',       val:selected.trend==='↑'?'Escalating':selected.trend==='↓'?'Receding':'Stable', color:tc(selected.trend) },
                ].map((stat, i) => (
                  <div key={i} style={{ background:'rgba(255,255,255,0.03)', borderRadius:10, padding:'11px 14px' }}>
                    <div style={{ fontFamily:'var(--font-mono)', fontSize:'0.66rem', color:'#6b8fa3', marginBottom:4, textTransform:'uppercase', letterSpacing:'0.1em' }}>{stat.label}</div>
                    <div style={{ fontFamily:'var(--font-display)', fontSize:'1.15rem', fontWeight:800, color:stat.color }}>{stat.val}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </div>
    </section>
  );
}