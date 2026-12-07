
import './App.css'

import Optimization from './pages/Optimization'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import MainLayout from './components/layout/MainLayout'
import Overview from './pages/Overview'
import Resources from './pages/Resources'

const features = {
  '/cost-analytics': [
    'Cost Analytics',
    'Explore cloud spending patterns, service costs and budget trends.',
  ],
  '/predictive': [
    'Predictive Intelligence',
    'Forecast future cloud costs and capacity requirements.',
  ],
  '/simulator': [
    'What-if Infrastructure Simulator',
    'Compare infrastructure configurations before applying changes.',
  ],
  '/root-cause': [
    'Cost Root Cause Analysis',
    'Investigate the resources and workloads behind cost changes.',
  ],
  '/autonomous': [
    'Autonomous Optimization',
    'Review policy-controlled infrastructure optimization actions.',
  ],
  '/verification': [
    'Verification & Rollback',
    'Verify optimization results and review rollback options.',
  ],
  '/learning': [
    'Optimization Learning',
    'Compare predicted outcomes with actual infrastructure results.',
  ],
  '/alerts': [
    'Alerts & Notifications',
    'Review important infrastructure and cost notifications.',
  ],
  '/settings': [
    'Platform Settings',
    'Manage cloud integration and platform preferences.',
  ],
}

function FeaturePage({ title, description }) {
  return (
    <div className="placeholder-page">
      <div className="eyebrow">
        <span className="eyebrow-dot" />
        CLOUDOPT MODULE
      </div>

      <h1>{title}</h1>
      <p>{description}</p>

      <div className="coming-soon-card">
        <div className="coming-soon-icon">✦</div>
        <h2>Module foundation created</h2>
        <p>
          This module will be implemented in the next development stages.
          Its interface and functionality will be connected progressively.
        </p>
        <span>UNDER DEVELOPMENT</span>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Overview />} />

          {/* Live Resource Monitoring */}
          <Route path="/resources" element={<Resources />} />

          <Route path="/optimization" element={<Optimization />} />

          {/* Remaining feature modules */}
          {Object.entries(features).map(([path, details]) => (
            <Route
              key={path}
              path={path}
              element={
                <FeaturePage
                  title={details[0]}
                  description={details[1]}
                />
              }
            />
          ))}
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
