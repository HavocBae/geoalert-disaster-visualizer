export const DISASTERS = [
  {
    id: 'earthquake',
    name: 'Earthquake',
    icon: '🌍',
    color: '#f4a261',
    chipClass: 'chip-earthquake',
    borderColor: 'rgba(244,162,97,0.4)',
    glowColor: 'rgba(244,162,97,0.15)',
    params: [
      { id: 'magnitude', label: 'Magnitude (Richter)', min: 1, max: 9.5, step: 0.1, default: 5.5, unit: 'M' },
      { id: 'depth', label: 'Focal Depth (km)', min: 1, max: 700, step: 5, default: 30, unit: 'km' },
      { id: 'population', label: 'Population Density (per km²)', min: 10, max: 10000, step: 50, default: 1000, unit: '/km²' },
    ],
    computeResult: ({ magnitude, depth, population }) => {
      const base = Math.pow(10, magnitude - 4) / (depth * 0.5);
      const impact = base * (population / 1000);
      const radius = Math.round(magnitude * 80);
      const casualties = Math.round(impact * 120);
      const severity = Math.min(100, Math.round((magnitude / 9.5) * 100));
      return {
        severity,
        radius,
        casualties,
        label: severity > 70 ? 'CATASTROPHIC' : severity > 40 ? 'SEVERE' : 'MODERATE',
        stats: [
          { key: 'Impact Radius', val: `${radius} km` },
          { key: 'Est. Casualties', val: casualties.toLocaleString() },
          { key: 'Buildings at Risk', val: `${Math.round(casualties * 3.2).toLocaleString()}` },
          { key: 'Aftershock Prob.', val: `${Math.round(magnitude * 9)}%` },
        ]
      };
    },
    features: [
      'Richter magnitude simulation',
      'Focal depth impact modeling',
      'Aftershock probability analysis',
      'Building damage estimation',
      'Tsunami trigger assessment',
    ],
    description: 'Seismic activity simulation using magnitude and depth parameters to estimate ground shaking intensity, structural damage, and secondary hazard triggers.',
  },
  {
    id: 'flood',
    name: 'Flood / Tsunami',
    icon: '🌊',
    color: '#48cae4',
    chipClass: 'chip-flood',
    borderColor: 'rgba(72,202,228,0.4)',
    glowColor: 'rgba(72,202,228,0.1)',
    params: [
      { id: 'rainfall', label: 'Rainfall Intensity (mm/hr)', min: 5, max: 300, step: 5, default: 80, unit: 'mm/hr' },
      { id: 'duration', label: 'Duration (hours)', min: 1, max: 72, step: 1, default: 12, unit: 'hrs' },
      { id: 'elevation', label: 'Area Elevation (m)', min: 0, max: 200, step: 5, default: 20, unit: 'm' },
    ],
    computeResult: ({ rainfall, duration, elevation }) => {
      const volume = rainfall * duration;
      const risk = volume / (elevation + 1);
      const severity = Math.min(100, Math.round(risk * 0.8));
      const depth = Math.round((volume / 1000) * (100 / (elevation + 10)));
      return {
        severity,
        radius: Math.round(severity * 2.5),
        casualties: Math.round(severity * 80),
        label: severity > 70 ? 'CATASTROPHIC' : severity > 40 ? 'HIGH RISK' : 'LOW RISK',
        stats: [
          { key: 'Flood Depth', val: `${depth} m` },
          { key: 'Area Inundated', val: `${Math.round(severity * 4)} km²` },
          { key: 'Displacement Risk', val: `${Math.round(severity * 0.9)}%` },
          { key: 'Water Volume', val: `${Math.round(volume / 100)} MCM` },
        ]
      };
    },
    features: [
      'Rainfall intensity modeling',
      'Inundation area mapping',
      'Elevation-based risk scoring',
      'Displacement population estimate',
      'River overflow thresholds',
    ],
    description: 'Hydrological simulation combining rainfall, terrain elevation, and duration to compute flood depth, inundation extent, and population displacement risk.',
  },
  {
    id: 'wildfire',
    name: 'Wildfire',
    icon: '🔥',
    color: '#ff6b35',
    chipClass: 'chip-wildfire',
    borderColor: 'rgba(255,107,53,0.4)',
    glowColor: 'rgba(255,107,53,0.1)',
    params: [
      { id: 'windSpeed', label: 'Wind Speed (km/h)', min: 0, max: 120, step: 5, default: 40, unit: 'km/h' },
      { id: 'humidity', label: 'Relative Humidity (%)', min: 5, max: 95, step: 5, default: 25, unit: '%' },
      { id: 'fuelLoad', label: 'Vegetation Density (%)', min: 10, max: 100, step: 5, default: 60, unit: '%' },
    ],
    computeResult: ({ windSpeed, humidity, fuelLoad }) => {
      const fdi = (windSpeed * fuelLoad) / (humidity + 1);
      const severity = Math.min(100, Math.round(fdi * 0.7));
      const spreadRate = Math.round((windSpeed * fuelLoad) / 100);
      return {
        severity,
        radius: Math.round(severity * 3),
        casualties: Math.round(severity * 15),
        label: severity > 70 ? 'EXTREME' : severity > 40 ? 'HIGH' : 'MODERATE',
        stats: [
          { key: 'Spread Rate', val: `${spreadRate} km/h` },
          { key: 'Area Burned (est.)', val: `${Math.round(severity * 5)} km²` },
          { key: 'Fire Danger Index', val: Math.round(fdi).toLocaleString() },
          { key: 'Suppression Cost', val: `₹${Math.round(severity * 2.3)}Cr` },
        ]
      };
    },
    features: [
      'Fire Danger Index calculation',
      'Wind-driven spread modeling',
      'Vegetation fuel load analysis',
      'Air quality & smoke plume',
      'Evacuation zone demarcation',
    ],
    description: 'Fire behavior modeling using wind, humidity, and fuel load to predict spread rate, burned area, and evacuation urgency.',
  },
  {
    id: 'heatwave',
    name: 'Heatwave',
    icon: '☀️',
    color: '#ffd60a',
    chipClass: 'chip-heatwave',
    borderColor: 'rgba(255,214,10,0.4)',
    glowColor: 'rgba(255,214,10,0.08)',
    params: [
      { id: 'temperature', label: 'Peak Temperature (°C)', min: 30, max: 55, step: 0.5, default: 42, unit: '°C' },
      { id: 'heatDays', label: 'Duration (consecutive days)', min: 1, max: 30, step: 1, default: 5, unit: 'days' },
      { id: 'humidity2', label: 'Humidity (%)', min: 10, max: 90, step: 5, default: 40, unit: '%' },
    ],
    computeResult: ({ temperature, heatDays, humidity2 }) => {
      const heatIndex = temperature + (humidity2 * 0.3);
      const severity = Math.min(100, Math.round(((heatIndex - 30) / 30) * 100 * (heatDays / 5)));
      return {
        severity,
        radius: Math.round(severity * 4),
        casualties: Math.round(severity * 25),
        label: severity > 70 ? 'EXTREME DANGER' : severity > 40 ? 'DANGER' : 'CAUTION',
        stats: [
          { key: 'Heat Index', val: `${Math.round(heatIndex)}°C` },
          { key: 'Health Risk', val: severity > 70 ? 'Critical' : 'High' },
          { key: 'Water Demand', val: `+${Math.round(severity * 0.8)}%` },
          { key: 'Power Demand', val: `+${Math.round(severity * 1.2)}%` },
        ]
      };
    },
    features: [
      'Heat Index computation',
      'Urban Heat Island effect',
      'Health vulnerability mapping',
      'Infrastructure stress analysis',
      'Cooling center demand forecast',
    ],
    description: 'Thermal stress simulation modeling extreme heat duration, humidity interaction, and population health vulnerability under prolonged heatwave conditions.',
  },
  {
    id: 'drought',
    name: 'Drought',
    icon: '🌾',
    color: '#c77dff',
    chipClass: 'chip-drought',
    borderColor: 'rgba(199,125,255,0.4)',
    glowColor: 'rgba(199,125,255,0.08)',
    params: [
      { id: 'rainfall2', label: 'Rainfall Deficit (%)', min: 10, max: 100, step: 5, default: 50, unit: '%' },
      { id: 'soilMoisture', label: 'Soil Moisture Index', min: 0, max: 100, step: 5, default: 30, unit: '%' },
      { id: 'duration2', label: 'Duration (months)', min: 1, max: 36, step: 1, default: 6, unit: 'mo' },
    ],
    computeResult: ({ rainfall2, soilMoisture, duration2 }) => {
      const spi = (rainfall2 / 100) * (1 - soilMoisture / 100) * Math.sqrt(duration2);
      const severity = Math.min(100, Math.round(spi * 40));
      return {
        severity,
        radius: Math.round(severity * 6),
        casualties: Math.round(severity * 5),
        label: severity > 70 ? 'EXCEPTIONAL' : severity > 40 ? 'EXTREME' : 'MODERATE',
        stats: [
          { key: 'SPI Score', val: `-${(spi).toFixed(2)}` },
          { key: 'Crop Loss Est.', val: `${Math.round(severity * 0.7)}%` },
          { key: 'Water Deficit', val: `${Math.round(severity * 120)} MCM` },
          { key: 'Food Risk Pop.', val: `${Math.round(severity * 0.8)}M` },
        ]
      };
    },
    features: [
      'Standardized Precipitation Index',
      'Agricultural crop loss modeling',
      'Groundwater depletion tracking',
      'Food security risk analysis',
      'Reservoir level forecasting',
    ],
    description: 'Long-term water deficit analysis using precipitation anomaly, soil moisture, and duration to assess agricultural, hydrological, and socioeconomic drought impact.',
  },
];