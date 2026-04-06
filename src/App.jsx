import React from 'react';
import StarField from './components/StarField';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ProblemDescription from './components/ProblemDescription';
import ModulesSection from './components/ModulesSection';
import WorkflowDiagram from './components/WorkflowDiagram';
import GlobeSection from './components/GlobeSection';
import WeatherDashboard from './components/WeatherDashboard';
import RiskTimeline from './components/RiskTimeline';
import DisasterSimulator from './components/DisasterSimulator';
import SourceCode from './components/SourceCode';
import Screenshots from './components/Screenshots';
import Portfolio from './components/Portfolio';

export default function App() {
  return (
    <div style={{ position: 'relative' }}>
      <StarField />
      <Navbar />
      <main style={{ position: 'relative', zIndex: 1 }}>
        <HeroSection />
        <ProblemDescription />
        <ModulesSection />
        <WorkflowDiagram />
        <GlobeSection />
        <WeatherDashboard />
        <RiskTimeline />
        <DisasterSimulator />
        <SourceCode />
        <Screenshots />
        <Portfolio />
      </main>
    </div>
  );
}