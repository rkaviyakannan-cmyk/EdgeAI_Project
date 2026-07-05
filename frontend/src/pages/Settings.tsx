import React, { useState } from 'react';
import { useTwinState } from '../hooks/useTwinState';
import { 
  Save, 
  Server, 
  Sliders, 
  BellRing,
  RotateCcw
} from 'lucide-react';

export const Settings: React.FC = () => {
  const { settings, updateSettings } = useTwinState();

  // Local Form state initialized from hook settings
  const [apiEndpoint, setApiEndpoint] = useState(settings.apiEndpoint);
  const [esp32Ip, setEsp32Ip] = useState(settings.esp32Ip);
  const [tempThreshold, setTempThreshold] = useState(settings.tempThreshold);
  const [healthThreshold, setHealthThreshold] = useState(settings.healthThreshold);
  const [refreshRate, setRefreshRate] = useState(settings.refreshRate);
  const [notificationsEnabled, setNotificationsEnabled] = useState(settings.notificationsEnabled);
  const [showSaveAlert, setShowSaveAlert] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      apiEndpoint,
      esp32Ip,
      tempThreshold: Number(tempThreshold),
      healthThreshold: Number(healthThreshold),
      refreshRate: Number(refreshRate),
      notificationsEnabled
    });
    
    setShowSaveAlert(true);
    setTimeout(() => setShowSaveAlert(false), 3000);
  };

  const handleResetDefaults = () => {
    setApiEndpoint('http://localhost:8000');
    setEsp32Ip('192.168.1.100');
    setTempThreshold(75.0);
    setHealthThreshold(60.0);
    setRefreshRate(1000);
    setNotificationsEnabled(true);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-brand-bg relative industrial-grid-subtle">
      
      {/* HEADER SECTION */}
      <div>
        <h2 className="text-sm font-mono font-bold tracking-wider text-brand-primary uppercase glow-text-primary">Twin System Settings</h2>
        <p className="text-xs text-slate-400 font-mono">Configure Edge hardware endpoints, calibration parameters, and display rates</p>
      </div>

      {/* SAVE CONFIRMATION FLASH CARD */}
      {showSaveAlert && (
        <div className="bg-brand-healthy/15 border border-brand-healthy/35 p-3 rounded-lg text-xs font-mono text-brand-healthy animate-fade-in flex items-center justify-between">
          <span>SYSTEM CALIBRATION PARAMETERS LOADED & APPLIED IN SYSTEM CORE.</span>
          <span className="text-[10px] bg-brand-healthy/20 px-2 py-0.5 rounded font-bold">READY</span>
        </div>
      )}

      {/* SETTINGS FORM */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-mono text-xs">
        
        {/* API AND SERVER ENDPOINTS BOX */}
        <div className="glass-panel p-5 rounded-xl space-y-5">
          <h4 className="text-xs font-bold tracking-wider text-slate-300 uppercase flex items-center border-b border-slate-800 pb-3">
            <Server className="w-4 h-4 mr-2 text-brand-primary" />
            API & Server Connections
          </h4>
          
          <div className="space-y-2">
            <label className="text-slate-400 block font-semibold">FastAPI Backend Endpoint URL</label>
            <input 
              type="url" 
              value={apiEndpoint}
              onChange={(e) => setApiEndpoint(e.target.value)}
              placeholder="e.g. http://127.0.0.1:8000"
              className="w-full px-3 py-2.5 bg-slate-950/60 border border-slate-800 text-slate-200 rounded-lg focus:outline-none focus:border-brand-primary/50"
              required
            />
            <span className="text-[10px] text-slate-500 block leading-normal">
              Direct connection address of the FastAPI diagnostics model wrapper server.
            </span>
          </div>

          <div className="space-y-2 pt-2">
            <label className="text-slate-400 block font-semibold">ESP32 Edge Device IP Address</label>
            <input 
              type="text" 
              value={esp32Ip}
              onChange={(e) => setEsp32Ip(e.target.value)}
              placeholder="e.g. 192.168.1.100"
              className="w-full px-3 py-2.5 bg-slate-950/60 border border-slate-800 text-slate-200 rounded-lg focus:outline-none focus:border-brand-primary/50"
              required
            />
            <span className="text-[10px] text-slate-500 block leading-normal">
              Target IP of the ESP32 node emitting raw thermal sensors updates via WebSocket.
            </span>
          </div>
        </div>

        {/* THRESHOLD SENSORS LIMITS BOX */}
        <div className="glass-panel p-5 rounded-xl space-y-5">
          <h4 className="text-xs font-bold tracking-wider text-slate-300 uppercase flex items-center border-b border-slate-800 pb-3">
            <Sliders className="w-4 h-4 mr-2 text-brand-primary" />
            Calibration & Failure Limits
          </h4>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-slate-400 block font-semibold">Thermal Warn Threshold (°C)</label>
              <input 
                type="number" 
                step="0.1"
                value={tempThreshold}
                onChange={(e) => setTempThreshold(Number(e.target.value))}
                className="w-full px-3 py-2.5 bg-slate-950/60 border border-slate-800 text-slate-200 rounded-lg focus:outline-none focus:border-brand-primary/50"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-slate-400 block font-semibold">Critical Health Limit (%)</label>
              <input 
                type="number" 
                value={healthThreshold}
                onChange={(e) => setHealthThreshold(Number(e.target.value))}
                className="w-full px-3 py-2.5 bg-slate-950/60 border border-slate-800 text-slate-200 rounded-lg focus:outline-none focus:border-brand-primary/50"
                required
              />
            </div>
          </div>
          <span className="text-[10px] text-slate-500 block leading-normal pt-1">
            Setting limits establishes the alert bounds for the 3D model color transition maps and dashboard status panels.
          </span>

          <div className="space-y-2 pt-2">
            <label className="text-slate-400 block font-semibold">Sensor Polling Refresh Rate</label>
            <select 
              value={refreshRate}
              onChange={(e) => setRefreshRate(Number(e.target.value))}
              className="w-full px-3 py-2.5 bg-slate-950/60 border border-slate-800 text-slate-300 rounded-lg focus:outline-none focus:border-brand-primary/50"
            >
              <option value="500">500 ms (Fast Streams)</option>
              <option value="1000">1.0 second (Standard)</option>
              <option value="2000">2.0 seconds (Coarse telemetry)</option>
              <option value="5000">5.0 seconds (High Latency)</option>
              <option value="10000">10.0 seconds (Battery Saving)</option>
            </select>
            <span className="text-[10px] text-slate-500 block leading-normal">
              Determines how fast the dashboard triggers GET HTTP calls to retrieve new frames of diagnostic telemetry.
            </span>
          </div>
        </div>

        {/* ALERTS AND DISPLAY TOGGLES */}
        <div className="glass-panel p-5 rounded-xl space-y-5 lg:col-span-2">
          <h4 className="text-xs font-bold tracking-wider text-slate-300 uppercase flex items-center border-b border-slate-800 pb-3">
            <BellRing className="w-4 h-4 mr-2 text-brand-primary" />
            Core Alerts & Notification Behaviors
          </h4>

          <div className="flex items-center space-x-3.5">
            <input 
              type="checkbox" 
              id="notifToggle"
              checked={notificationsEnabled}
              onChange={(e) => setNotificationsEnabled(e.target.checked)}
              className="w-4.5 h-4.5 rounded border-slate-800 bg-slate-950 text-brand-primary focus:ring-brand-primary/30"
            />
            <div>
              <label htmlFor="notifToggle" className="font-bold text-slate-300 cursor-pointer">
                Enable Audible Alarm & Display Popups
              </label>
              <p className="text-[10px] text-slate-500 mt-0.5 leading-normal">
                Trigger system dashboard flashes and sound alerts immediately when a joint temperature exceeds threshold bounds.
              </p>
            </div>
          </div>
        </div>

        {/* ACTION BUTTONS FOOTER */}
        <div className="flex justify-between items-center lg:col-span-2 pt-2">
          <button 
            type="button"
            onClick={handleResetDefaults}
            className="flex items-center space-x-2 px-4 py-2.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 rounded transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>RESET DEFAULTS</span>
          </button>
          
          <button 
            type="submit"
            className="flex items-center space-x-2 px-6 py-2.5 bg-brand-primary/10 hover:bg-brand-primary/20 border border-brand-primary/30 text-brand-primary rounded font-bold transition-all shadow-[0_0_15px_rgba(0,229,255,0.06)]"
          >
            <Save className="w-4 h-4" />
            <span>SAVE PARAMETERS</span>
          </button>
        </div>

      </form>

    </div>
  );
};
export default Settings;
