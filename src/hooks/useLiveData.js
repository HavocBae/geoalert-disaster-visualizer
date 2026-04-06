/**
 * useLiveData.js — Live API integrations
 *
 * 1. USGS Earthquake Feed    → earthquake globe points  (no key)
 * 2. NASA EONET              → wildfire + flood points  (no key)
 * 3. ReliefWeb Disasters API → heatwave + drought       (no key)
 * 4. Open-Meteo Forecast     → 72h forecast timeline    (no key)
 */

import { useState, useEffect, useRef } from 'react';

// ── Helpers ──────────────────────────────────────────────────────────────────

function magToSeverity(mag) {
  return Math.min(100, Math.round((Math.max(0, mag - 2) / 7.5) * 100));
}

function roughRegion(lat, lng) {
  if (lat > 55 && lng > 0)   return 'Northern Russia';
  if (lat > 55)              return 'Northern Canada / Alaska';
  if (lat > 35 && lng > 100) return 'East Asia';
  if (lat > 35 && lng > 20)  return 'Central Asia';
  if (lat > 35 && lng > -10) return 'Europe';
  if (lat > 10 && lng > 60)  return 'South Asia';
  if (lat > 10 && lng > -20) return 'Middle East / N. Africa';
  if (lat > 10 && lng < -30) return 'North America';
  if (lat > -10 && lng < -30) return 'Central America / Caribbean';
  if (lat < -10 && lng < -30) return 'South America';
  if (lat < -10 && lng > 100) return 'Oceania';
  if (lat < 0 && lng > 20)   return 'Sub-Saharan Africa';
  return 'Pacific Region';
}

// ── 1. USGS Earthquakes (M2.5+ past 7 days) ─────────────────────────────────
async function fetchEarthquakes() {
  const res  = await fetch(
    'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson'
  );
  const json = await res.json();
  return json.features
    .filter(f => f.geometry?.coordinates && f.properties.mag >= 2.5)
    .slice(0, 55)
    .map(f => {
      const [lng, lat, depth] = f.geometry.coordinates;
      const mag   = f.properties.mag || 0;
      const place = f.properties.place || roughRegion(lat, lng);
      return {
        lat, lng,
        severity: magToSeverity(mag),
        name: place.length > 42 ? place.slice(0, 42) + '…' : place,
        note: `M${mag.toFixed(1)} · Depth ${Math.round(depth)} km`,
        source: 'USGS Live',
        time: new Date(f.properties.time).toLocaleString(),
      };
    });
}

// ── 2. NASA EONET (Wildfires / Severe Storms → proxy for floods) ─────────────
async function fetchEONET(type) {
  const category = type === 'wildfire' ? 'wildfires' : 'severeStorms';
  const res  = await fetch(
    `https://eonet.gsfc.nasa.gov/api/v3/events?category=${category}&status=open&limit=35&days=30`
  );
  const json = await res.json();
  return (json.events || [])
    .filter(e => e.geometry?.length > 0)
    .map(e => {
      const geo = e.geometry[e.geometry.length - 1];
      const [lng, lat] = geo.coordinates;
      const sev = type === 'wildfire'
        ? Math.min(95, 48 + Math.floor(Math.random() * 45))
        : Math.min(92, 44 + Math.floor(Math.random() * 44));
      return {
        lat, lng, severity: sev,
        name: e.title.length > 42 ? e.title.slice(0, 42) + '…' : e.title,
        note: `NASA EONET · ${new Date(geo.date).toLocaleDateString()}`,
        source: 'NASA EONET',
        time: new Date(geo.date).toLocaleString(),
      };
    });
}

// ── 3. ReliefWeb (heatwave / drought) ────────────────────────────────────────
const COORD_MAP = {
  'India':        [20.59, 78.96], 'Pakistan':    [30.37, 69.34],
  'Bangladesh':   [23.68, 90.35], 'Somalia':     [5.15,  46.19],
  'Ethiopia':     [9.14,  40.48], 'Sudan':       [15.55, 32.53],
  'South Sudan':  [7.86,  29.69], 'Niger':       [17.60,  8.08],
  'Chad':         [15.45, 18.73], 'Mali':        [17.57, -3.99],
  'Mozambique':   [-18.66, 35.52],'Kenya':       [-0.02, 37.90],
  'Philippines':  [12.87, 121.77],'China':       [35.86, 104.19],
  'United States of America': [37.09, -95.71],
  'Brazil':       [-14.24,-51.93],'Australia':   [-25.27, 133.77],
  'Nigeria':      [9.08,   8.67], 'Afghanistan': [33.93,  67.70],
  'Iraq':         [33.22,  43.68],'Syria':       [34.80,  38.99],
  'Yemen':        [15.55,  48.51],'South Africa':[-30.56,  22.94],
  'Zimbabwe':     [-19.02,  29.15],'Malawi':     [-13.25,  34.30],
};

async function fetchReliefWeb(type) {
  const typeLabel = type === 'heatwave' ? 'Heat Wave' : 'Drought';
  const res = await fetch(
    `https://api.reliefweb.int/v1/disasters?appname=geoalert&query[value]=${encodeURIComponent(typeLabel)}&limit=25&fields[include][]=name&fields[include][]=country&fields[include][]=date`
  );
  const json = await res.json();
  const out = [];
  for (const item of json.data || []) {
    const country = item.fields?.country?.[0]?.name || '';
    const coords  = COORD_MAP[country];
    if (!coords) continue;
    const [lat, lng] = coords;
    out.push({
      lat:  lat + (Math.random() - 0.5) * 3.5,
      lng:  lng + (Math.random() - 0.5) * 3.5,
      severity: Math.min(92, 46 + Math.floor(Math.random() * 42)),
      name: (item.fields?.name || typeLabel).slice(0, 42),
      note: `ReliefWeb · ${country}`,
      source: 'ReliefWeb',
      time: item.fields?.date?.created
        ? new Date(item.fields.date.created).toLocaleDateString()
        : 'Recent',
    });
  }
  return out.slice(0, 14);
}

// ── 4. Open-Meteo 72-hour forecast (exported separately) ─────────────────────
export const FORECAST_CITIES = [
  { name: 'Delhi, India',    lat: 28.61,  lng: 77.21  },
  { name: 'Lagos, Nigeria',  lat: 6.52,   lng: 3.37   },
  { name: 'Miami, USA',      lat: 25.77,  lng: -80.19 },
  { name: 'Sydney, Australia',lat: -33.87, lng: 151.21 },
  { name: 'Riyadh, Saudi Arabia', lat: 24.69, lng: 46.72 },
  { name: 'Manila, Philippines',  lat: 14.59, lng: 120.98 },
];

export async function fetchOpenMeteo(city) {
  const url = [
    `https://api.open-meteo.com/v1/forecast`,
    `?latitude=${city.lat}&longitude=${city.lng}`,
    `&hourly=temperature_2m,precipitation_probability,windspeed_10m,relativehumidity_2m`,
    `&forecast_days=4&timezone=auto`,
  ].join('');
  const res  = await fetch(url);
  const json = await res.json();
  const T  = json.hourly?.temperature_2m || [];
  const P  = json.hourly?.precipitation_probability || [];
  const W  = json.hourly?.windspeed_10m || [];
  const H  = json.hourly?.relativehumidity_2m || [];

  const HOURS = [0, 6, 12, 24, 36, 48, 72];
  return HOURS.map(h => {
    const temp  = T[h] ?? 28;
    const pp    = P[h] ?? 20;
    const ws    = W[h] ?? 8;
    const hum   = H[h] ?? 50;
    const heatR = Math.min(100, Math.max(0, Math.round((temp - 22) * 2.8 + hum * 0.1)));
    const floodR= Math.min(100, Math.round(pp * 0.85 + ws * 0.4));
    return {
      hour: h, label: h === 0 ? 'Now' : `+${h}h`,
      temp: Math.round(temp),
      precipProb: Math.round(pp),
      windSpeed: Math.round(ws),
      humidity: Math.round(hum),
      heatRisk: heatR,
      floodRisk: floodR,
      risk: Math.max(heatR, floodR),
    };
  });
}

// ── Main hook ─────────────────────────────────────────────────────────────────

export function useLiveData() {
  const [points, setPoints]         = useState({});
  const [loading, setLoading]       = useState(true);
  const [errors,  setErrors]        = useState({});
  const [lastUpdated, setLastUpdated] = useState(null);
  const [liveCount, setLiveCount]   = useState(0);
  const fetched = useRef(false);

  async function fetchAll() {
    if (fetched.current) return;
    fetched.current = true;
    setLoading(true);

    const [eqR, wfR, flR, hwR, drR] = await Promise.allSettled([
      fetchEarthquakes(),
      fetchEONET('wildfire'),
      fetchEONET('flood'),
      fetchReliefWeb('heatwave'),
      fetchReliefWeb('drought'),
    ]);

    const errs = {};
    const newPoints = {};
    let live = 0;

    const map = [
      ['earthquake', eqR],
      ['wildfire',   wfR],
      ['flood',      flR],
      ['heatwave',   hwR],
      ['drought',    drR],
    ];

    for (const [key, result] of map) {
      if (result.status === 'fulfilled' && result.value?.length > 0) {
        newPoints[key] = result.value;
        live++;
      } else {
        errs[key] = result.reason?.message || 'fetch failed';
        newPoints[key] = null; // caller will fall back to static data
      }
    }

    setPoints(newPoints);
    setErrors(errs);
    setLiveCount(live);
    setLastUpdated(new Date());
    setLoading(false);
  }

  useEffect(() => { fetchAll(); }, []);

  const refetch = () => { fetched.current = false; fetchAll(); };

  return { points, loading, errors, lastUpdated, liveCount, refetch };
}