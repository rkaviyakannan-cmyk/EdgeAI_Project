import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTwinState } from '../hooks/useTwinState';
import { 
  LayoutDashboard, 
  Cpu, 
  TrendingUp, 
  Wrench, 
  Brain, 
  History as HistoryIcon, 
  Settings as SettingsIcon,
  ShieldAlert
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { telemetry } = useTwinState();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Digital Twin', path: '/digital-twin', icon: Cpu },
    { name: 'Analytics', path: '/analytics', icon: TrendingUp },
    { name: 'Maintenance', path: '/maintenance', icon: Wrench },
    { name: 'AI Insights', path: '/ai-insights', icon: Brain },
    { name: 'History', path: '/history', icon: HistoryIcon },
    { name: 'Settings', path: '/settings', icon: SettingsIcon },
  ];

  return (
    <aside className="w-64 h-screen glass-panel flex flex-col justify-between border-r border-brand-primary/10 select-none z-10">
      <div>
        {/* LOGO AREA */}
        <div className="p-6 border-b border-brand-primary/10 flex items-center space-x-3 bg-brand-bg/40">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-brand-primary/10 border border-brand-primary/30">
            <ShieldAlert className={`w-6 h-6 text-brand-primary ${telemetry?.alertLevel === 'critical' ? 'animate-pulse text-brand-critical' : telemetry?.alertLevel === 'warning' ? 'text-brand-warning' : 'text-brand-primary'}`} />
            <div className="absolute inset-0 rounded-lg bg-brand-primary/5 filter blur-sm"></div>
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-wider text-brand-primary uppercase glow-text-primary">TwinCenter</h1>
            <p className="text-xxs text-slate-400 font-mono tracking-widest">TWIN-CORE V2.4</p>
          </div>
        </div>

        {/* NAVIGATION ITEMS */}
        <nav className="p-4 space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            // Match exactly or subpaths
            const isActive = location.pathname === item.path;
            
            return (
              <button
                key={item.name}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center px-4 py-3 rounded-lg text-sm transition-all duration-300 font-medium group relative ${
                  isActive 
                    ? 'text-brand-primary bg-brand-primary/10 border-l-2 border-brand-primary shadow-[0_0_15px_rgba(0,229,255,0.08)]' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border-l-2 border-transparent'
                }`}
              >
                {isActive && (
                  <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-brand-primary/5 to-transparent rounded-lg pointer-events-none"></span>
                )}
                
                <Icon className={`w-5 h-5 mr-3 transition-transform duration-300 group-hover:scale-110 ${
                  isActive ? 'text-brand-primary' : 'text-slate-400 group-hover:text-slate-200'
                }`} />
                <span className="tracking-wide">{item.name}</span>
                
                {item.name === 'Maintenance' && telemetry && telemetry.alertLevel !== 'healthy' && (
                  <span className={`ml-auto w-2 h-2 rounded-full ${
                    telemetry.alertLevel === 'critical' ? 'bg-brand-critical animate-ping' : 'bg-brand-warning'
                  }`}></span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* FOOTER SYSTEM DETAILS */}
      <div className="p-6 border-t border-brand-primary/10 bg-brand-bg/40 font-mono text-[10px] text-slate-500 space-y-1">
        <div className="flex justify-between">
          <span>EDGE ENGINE:</span>
          <span className="text-brand-primary">ONLINE</span>
        </div>
        <div className="flex justify-between">
          <span>BUFFER STATS:</span>
          <span>98.8% SYNC</span>
        </div>
        <div className="text-center pt-2 text-[8px] tracking-widest uppercase border-t border-slate-800/40 text-slate-600">
          Industrial Control Unit
        </div>
      </div>
    </aside>
  );
};
export default Sidebar;
