import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import { TwinProvider } from './hooks/useTwinState';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Dashboard } from './pages/Dashboard';
import { DigitalTwinPage } from './pages/DigitalTwinPage';
import { Analytics } from './pages/Analytics';
import { Maintenance } from './pages/Maintenance';
import { AIInsights } from './pages/AIInsights';
import { History } from './pages/History';
import { Settings } from './pages/Settings';

function Layout() {
  return (
    <div className="flex h-screen bg-brand-bg text-slate-100 overflow-hidden font-sans select-none">
      {/* Dynamic Industrial Grid Background */}
      <div className="absolute inset-0 industrial-grid opacity-30 pointer-events-none z-0"></div>

      {/* Sidebar Panel */}
      <Sidebar />

      {/* Main Panel Viewport */}
      <div className="flex-grow flex flex-col overflow-hidden z-10 relative">
        <TopBar />
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-hidden flex flex-col">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/digital-twin" element={<DigitalTwinPage />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/maintenance" element={<Maintenance />} />
            <Route path="/ai-insights" element={<AIInsights />} />
            <Route path="/history" element={<History />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <TwinProvider>
      <Router>
        <Layout />
      </Router>
    </TwinProvider>
  );
}

export default App;
export { App };
