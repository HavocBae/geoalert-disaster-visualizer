# 🌌 GeoAlert — Global Disaster Impact Visualizer

A NASA-style interactive dashboard for simulating natural disaster impacts.
Built with React, react-globe.gl, and OpenWeatherMap API.

---

## 📁 File Structure

```
src/
├── App.jsx                   ← Root layout — imports all sections in order
├── index.js                  ← React entry point
├── index.css                 ← All global styles (dark theme, glassmorphism, fonts)
│
├── data/
│   └── disasters.js          ← Disaster configs, parameters, compute functions
│
└── components/
    ├── StarField.jsx          ← Canvas animated star background
    ├── Navbar.jsx             ← Sticky top navigation bar
    ├── HeroSection.jsx        ← Section 1: Problem statement + intro
    ├── ProblemDescription.jsx ← Section 2: Problem description + stats
    ├── ModulesSection.jsx     ← Section 3: Module details + key features
    ├── WorkflowDiagram.jsx    ← Section 4: Design layout / flowchart
    ├── GlobeSection.jsx       ← Section 5: Interactive 3D globe
    ├── WeatherDashboard.jsx   ← Section 5b: Live weather + disaster alerts
    ├── DisasterSimulator.jsx  ← Section 6: Interactive simulation sliders
    ├── SourceCode.jsx         ← Section 7: Source code highlights
    ├── Screenshots.jsx        ← Section 8: I/O screenshots with timestamps
    └── Portfolio.jsx          ← Section 9: Portfolio hyperlink + footer
```

---

## 🚀 Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm start

# 3. Open browser
http://localhost:3000
```

---

## 🔑 API Key (Optional — for live weather)

Open `src/components/WeatherDashboard.jsx` and replace:

```js
const API_KEY = 'YOUR_OPENWEATHER_API_KEY';
```

Get a free key at: https://openweathermap.org/api

Without a key, the app runs in **demo mode** with realistic sample data.

---

## 🔗 Portfolio Link

Open `src/components/Portfolio.jsx` and update the `href`:

```jsx
<a href="https://your-portfolio-website.com" ...>
```

---

## 🌍 Disaster Modules

| Module     | Parameters                          | Output                            |
|------------|-------------------------------------|-----------------------------------|
| Earthquake | Magnitude, Depth, Population        | Severity, Radius, Casualties      |
| Flood      | Rainfall, Duration, Elevation       | Flood depth, Inundation area      |
| Wildfire   | Wind speed, Humidity, Vegetation    | FDI, Spread rate, Burned area     |
| Heatwave   | Temperature, Duration, Humidity     | Heat index, Health risk           |
| Drought    | Rainfall deficit, Soil moisture     | SPI score, Crop loss, Food risk   |

---

## 🛠️ Tech Stack

- **React 18** — UI framework
- **react-globe.gl** — interactive 3D Earth (Three.js based)
- **HTML5 Canvas** — animated star background
- **CSS3** — glassmorphism, animations, responsive layout
- **OpenWeatherMap API** — live weather data + alert generation
- **Orbitron + Rajdhani + Share Tech Mono** — display fonts