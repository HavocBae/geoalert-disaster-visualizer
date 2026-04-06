import React, { useState, useEffect, useCallback } from 'react';

const OWM_KEY  = 'YOUR_OPENWEATHER_API_KEY'; // optional — paste your key here for OWM
const DEFAULT_CITY = 'Chennai';

// Open-Meteo geocoding (free, no key) — gets lat/lng from city name
async function geocodeCity(city) {
  const res  = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
  const json = await res.json();
  if (!json.results?.length) throw new Error('City not found');
  const r = json.results[0];
  return { lat: r.latitude, lng: r.longitude, name: r.name, country: r.country };
}

// Open-Meteo current weather (free, no key)
async function fetchOpenMeteoWeather(lat, lng) {
  const url = [
    'https://api.open-meteo.com/v1/forecast',
    `?latitude=${lat}&longitude=${lng}`,
    '&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m,surface_pressure,visibility,weather_code',
    '&timezone=auto',
  ].join('');
  const res  = await fetch(url);
  const json = await res.json();
  const c    = json.current;
  // Normalise to a structure similar to OWM so the rest of the component is the same
  return {
    main: {
      temp:       Math.round(c.temperature_2m),
      feels_like: Math.round(c.apparent_temperature),
      humidity:   c.relative_humidity_2m,
      pressure:   Math.round(c.surface_pressure),
    },
    wind:       { speed: Math.round(c.wind_speed_10m / 3.6 * 10) / 10 }, // km/h → m/s
    weather:    [{ description: wmoCodeToDesc(c.weather_code) }],
    visibility: (c.visibility ?? 10000),
    precipitation: c.precipitation ?? 0,
    source:     'Open-Meteo',
  };
}

// WMO weather code → human description
function wmoCodeToDesc(code) {
  if (code === 0)  return 'clear sky';
  if (code <= 3)   return 'partly cloudy';
  if (code <= 49)  return 'foggy';
  if (code <= 59)  return 'drizzle';
  if (code <= 69)  return 'rain';
  if (code <= 79)  return 'snow';
  if (code <= 82)  return 'rain showers';
  if (code <= 86)  return 'snow showers';
  if (code <= 99)  return 'thunderstorm';
  return 'variable';
}

// OpenWeatherMap (only if key provided)
async function fetchOWM(city) {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${OWM_KEY}&units=metric`
  );
  if (!res.ok) throw new Error('OWM fetch failed');
  const json = await res.json();
  return { ...json, source: 'OpenWeatherMap' };
}

function getAlerts(w) {
  const alerts = [];
  if (w.main.temp > 40)      alerts.push({ level: 'danger', msg: '🌡️ Extreme heat — heatwave conditions possible',         color: '#ff2d55' });
  else if (w.main.temp > 35) alerts.push({ level: 'warn',   msg: '☀️ High temperature — limit prolonged outdoor exposure', color: '#ffd60a' });
  if (w.main.humidity > 85)  alerts.push({ level: 'warn',   msg: '💧 Very high humidity — flood risk elevated in low areas',color: '#48cae4' });
  if (w.wind.speed > 15)     alerts.push({ level: 'danger', msg: '💨 Strong wind advisory — possible cyclone activity',     color: '#ff6b35' });
  if ((w.precipitation ?? 0) > 5) alerts.push({ level: 'warn', msg: '🌧️ Heavy precipitation — localised flooding possible', color: '#48cae4' });
  if (alerts.length === 0)   alerts.push({ level: 'safe',   msg: '✅ No active alerts — weather conditions are normal',    color: '#00ff88' });
  return alerts;
}

const DEMO = {
  name: 'Chennai', country: 'India',
  main: { temp: 38, feels_like: 44, humidity: 72, pressure: 1008 },
  wind: { speed: 6.2 },
  weather: [{ description: 'hazy sunshine' }],
  visibility: 4000, precipitation: 0,
  source: 'Demo',
};

export default function WeatherDashboard() {
  const [weather,  setWeather]  = useState(DEMO);
  const [cityName, setCityName] = useState('');
  const [input,    setInput]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [source,   setSource]   = useState('Demo');

  const fetchWeather = useCallback(async (city) => {
    if (!city.trim()) return;
    setLoading(true); setError('');
    try {
      let data;
      if (OWM_KEY !== 'YOUR_OPENWEATHER_API_KEY') {
        // Try OWM first
        try {
          data = await fetchOWM(city);
          data.name = data.name || city;
          data.country = data.sys?.country || '';
          setSource('OpenWeatherMap');
        } catch {
          // fall through to Open-Meteo
        }
      }
      if (!data) {
        // Open-Meteo (always free, no key)
        const geo  = await geocodeCity(city);
        const wx   = await fetchOpenMeteoWeather(geo.lat, geo.lng);
        data = { ...wx, name: geo.name, country: geo.country };
        setSource('Open-Meteo (free)');
      }
      setWeather(data);
      setCityName(`${data.name}${data.country ? ', ' + data.country : ''}`);
    } catch (e) {
      setError('City not found — check spelling and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-load default city on mount
  useEffect(() => { fetchWeather(DEFAULT_CITY); }, []);

  const alerts = getAlerts(weather);

  const cards = [
    { key: 'Temperature',  val: `${weather.main.temp}°C`,              color: '#ff6b35', bg: 'linear-gradient(90deg,#ff6b35,transparent)' },
    { key: 'Feels Like',   val: `${weather.main.feels_like}°C`,        color: '#ffd60a', bg: 'linear-gradient(90deg,#ffd60a,transparent)' },
    { key: 'Humidity',     val: `${weather.main.humidity}%`,           color: '#48cae4', bg: 'linear-gradient(90deg,#48cae4,transparent)' },
    { key: 'Wind Speed',   val: `${weather.wind.speed} m/s`,           color: '#c77dff', bg: 'linear-gradient(90deg,#c77dff,transparent)' },
    { key: 'Pressure',     val: `${weather.main.pressure} hPa`,        color: '#00ff88', bg: 'linear-gradient(90deg,#00ff88,transparent)' },
    { key: 'Visibility',   val: `${((weather.visibility||10000)/1000).toFixed(1)} km`, color: '#f4a261', bg: 'linear-gradient(90deg,#f4a261,transparent)' },
  ];

  return (
    <section id="weather">
      <div style={{ position: 'relative', zIndex: 2 }}>
        <p className="section-label">05b · Live Weather Intelligence</p>
        <h2 className="section-title">
          Weather <span className="gradient-text">Dashboard</span>
        </h2>

        {/* API source badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 24,
          padding: '7px 16px', borderRadius: 8,
          background: source === 'Demo' ? 'rgba(255,214,10,0.07)' : 'rgba(0,255,136,0.07)',
          border: `1px solid ${source === 'Demo' ? 'rgba(255,214,10,0.3)' : 'rgba(0,255,136,0.3)'}`,
        }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: source === 'Demo' ? '#ffd60a' : '#00ff88', animation: 'blink-dot 1.2s ease infinite' }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', letterSpacing: '0.1em',
            color: source === 'Demo' ? '#ffd60a' : '#00ff88' }}>
            {source === 'Demo' ? 'DEMO DATA — search a city to load live weather' : `LIVE — ${source}`}
          </span>
        </div>

        {/* Search */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 28, maxWidth: 460 }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchWeather(input)}
            placeholder="Search any city…"
            style={{
              flex: 1, background: 'rgba(255,255,255,0.04)',
              border: '1px solid var(--border-glow)', borderRadius: 10,
              padding: '12px 18px', color: 'var(--text-primary)',
              fontFamily: 'var(--font-body)', fontSize: '0.92rem', outline: 'none',
            }}
          />
          <button
            onClick={() => fetchWeather(input)}
            style={{
              background: 'var(--accent-cyan)', color: '#010609',
              border: 'none', borderRadius: 10, padding: '12px 22px',
              fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: '0.88rem',
              cursor: 'pointer', letterSpacing: '0.06em', transition: 'opacity 0.2s',
            }}
          >
            {loading ? '…' : 'SEARCH'}
          </button>
        </div>

        {error && (
          <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.88rem', color: '#ff6b35', marginBottom: 16 }}>
            ⚠️ {error}
          </div>
        )}

        {/* City heading */}
        <div style={{
          fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 700,
          color: 'var(--accent-cyan)', marginBottom: 22, letterSpacing: '0.08em',
        }}>
          📍 {cityName || weather.name} — {weather.weather[0].description}
        </div>

        {/* Weather cards */}
        <div className="weather-grid">
          {cards.map((c, i) => (
            <div key={i} className="weather-card">
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: c.bg }} />
              <div className="weather-val" style={{ color: c.color }}>{c.val}</div>
              <div className="weather-key">{c.key}</div>
            </div>
          ))}
        </div>

        {/* Alerts */}
        <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {alerts.map((a, i) => (
            <div key={i} className={`alert-banner alert-${a.level}`}>
              <div className="alert-dot" style={{ background: a.color }} />
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', fontWeight: 500 }}>
                {a.msg}
              </span>
            </div>
          ))}
        </div>

        {/* No-key note */}
        {OWM_KEY === 'YOUR_OPENWEATHER_API_KEY' && (
          <div style={{
            marginTop: 18, fontFamily: 'var(--font-mono)', fontSize: '0.74rem',
            color: '#6b8fa3', padding: '10px 16px',
            border: '1px dashed rgba(255,255,255,0.08)', borderRadius: 8, maxWidth: 520,
          }}>
            💡 Using Open-Meteo (free, no key). For richer data, add your OpenWeatherMap key
            to <code style={{ color: 'var(--accent-cyan)' }}>WeatherDashboard.jsx → OWM_KEY</code>
          </div>
        )}
      </div>
    </section>
  );
}