import React from 'react';
import { useTwinState } from '../hooks/useTwinState';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, BarChart, Bar, Legend
} from 'recharts';
import { 
  Thermometer, 
  BrainCircuit, 
  Percent, 
  Heart, 
  AlertOctagon, 
  Hourglass, 
  Activity, 
  Layers
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { telemetry, history, settings } = useTwinState();


  if (!telemetry) {
    return (
      <div className="flex-1 flex items-center justify-center bg-brand-bg font-mono text-sm text-slate-500">
        <Activity className="w-5 h-5 animate-spin mr-2 text-brand-primary" />
        INITIALIZING CORE MONITORING TELEMETRY...
      </div>
    );
  }

  // Pre-process chart data
  // 1. Live Temperature (take last 15 ticks of history)
  const liveChartData = [...history].slice(0, 15).reverse().map(h => ({
    time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    temp: h.temperature
  }));

  // 2. Health Trend
  const healthTrendData = [...history].slice(0, 20).reverse().map((h, i) => {
    let health = 98.4 - (h.temperature > 70 ? (h.temperature - 60) * 0.8 : 0);
    if (h.alertLevel === 'critical') health = 24.8;
    return {
      index: i,
      time: new Date(h.timestamp).toLocaleTimeString([], { minute: '2-digit', second: '2-digit' }),
      health: parseFloat(health.toFixed(1))
    };
  });

  // 3. Weekly stats (static representation of a healthy engine vs anomalous wear)
  const weeklyData = [
    { name: 'Mon', AvgTemp: 41.5, MaxTemp: 44.2, AlarmCount: 0 },
    { name: 'Tue', AvgTemp: 42.1, MaxTemp: 46.8, AlarmCount: 0 },
    { name: 'Wed', AvgTemp: 48.4, MaxTemp: 78.5, AlarmCount: 2 }, // Fan glitch
    { name: 'Thu', AvgTemp: 43.0, MaxTemp: 45.2, AlarmCount: 0 },
    { name: 'Fri', AvgTemp: 42.8, MaxTemp: 47.1, AlarmCount: 0 },
    { name: 'Sat', AvgTemp: 52.4, MaxTemp: 98.4, AlarmCount: 5 }, // Emergency stop event
    { name: 'Sun', AvgTemp: 41.2, MaxTemp: 43.0, AlarmCount: 0 },
  ];

  // 4. Daily stats (hourly comparison)
  const dailyData = [
    { hour: '08:00', load: 65, temp: 41 },
    { hour: '10:00', load: 85, temp: 44 },
    { hour: '12:00', load: 90, temp: 45 },
    { hour: '14:00', load: 95, temp: 48 },
    { hour: '16:00', load: 70, temp: 43 },
    { hour: '18:00', load: 60, temp: 42 },
  ];

  // Helper colors for Alert Level Card
  const getAlertColor = (level: string) => {
    switch (level) {
      case 'critical': return 'text-brand-critical glow-text-critical bg-brand-critical/10 border-brand-critical/20';
      case 'warning': return 'text-brand-warning glow-text-warning bg-brand-warning/10 border-brand-warning/20';
      default: return 'text-brand-healthy glow-text-healthy bg-brand-healthy/10 border-brand-healthy/20';
    }
  };

  const getAlertLabel = (level: string) => {
    switch (level) {
      case 'critical': return 'CRITICAL FAULT';
      case 'warning': return 'THERMAL WARNING';
      default: return 'OPERATIONAL';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-brand-bg relative industrial-grid-subtle">
      {/* SCANNING RADAR SHIMMER EFFECT IN CORNER */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-brand-primary/5 rounded-full filter blur-3xl opacity-30 pointer-events-none"></div>

      {/* KPI GRID HEADER */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Live Temperature */}
        <div className={`glass-panel p-4 rounded-xl relative overflow-hidden group hover:glass-panel-hover ${
          telemetry.alertLevel === 'critical' ? 'glow-border-critical' : telemetry.alertLevel === 'warning' ? 'glow-border-warning' : 'glow-border-healthy'
        }`}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xxs font-mono text-slate-400 tracking-wider uppercase">Live Temperature</p>
              <h3 className="text-2xl font-bold font-mono mt-1 text-slate-100">
                {telemetry.liveTemperature} <span className="text-brand-primary text-sm">°C</span>
              </h3>
            </div>
            <div className={`p-2.5 rounded-lg ${telemetry.alertLevel === 'critical' ? 'bg-brand-critical/15 text-brand-critical' : telemetry.alertLevel === 'warning' ? 'bg-brand-warning/15 text-brand-warning' : 'bg-brand-healthy/15 text-brand-healthy'}`}>
              <Thermometer className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xxs font-mono">
            <span className={telemetry.alertLevel === 'healthy' ? 'text-brand-healthy' : 'text-brand-warning'}>
              {telemetry.alertLevel === 'healthy' ? 'Nominal Range' : 'Thermal Offset Detected'}
            </span>
          </div>
        </div>

        {/* AI Prediction */}
        <div className="glass-panel p-4 rounded-xl hover:glass-panel-hover">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xxs font-mono text-slate-400 tracking-wider uppercase">AI Prediction</p>
              <h3 className="text-sm font-bold font-mono mt-2 text-slate-200 uppercase truncate max-w-[180px]" title={telemetry.aiPrediction}>
                {telemetry.aiPrediction}
              </h3>
            </div>
            <div className="p-2.5 rounded-lg bg-brand-primary/10 text-brand-primary">
              <BrainCircuit className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xxs font-mono text-slate-500">
            <span>Inference: {telemetry.inferenceTime} ms</span>
          </div>
        </div>

        {/* Confidence Score */}
        <div className="glass-panel p-4 rounded-xl hover:glass-panel-hover">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xxs font-mono text-slate-400 tracking-wider uppercase">Model Confidence</p>
              <h3 className="text-2xl font-bold font-mono mt-1 text-slate-100">
                {telemetry.confidenceScore} <span className="text-brand-primary text-sm">%</span>
              </h3>
            </div>
            <div className="p-2.5 rounded-lg bg-brand-secondary/15 text-brand-secondary">
              <Percent className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xxs font-mono text-slate-400">
            <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-brand-primary h-1.5 rounded-full transition-all duration-500" 
                style={{ width: `${telemetry.confidenceScore}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Machine Health */}
        <div className="glass-panel p-4 rounded-xl hover:glass-panel-hover">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xxs font-mono text-slate-400 tracking-wider uppercase">Machine Health</p>
              <h3 className="text-2xl font-bold font-mono mt-1 text-slate-100">
                {telemetry.machineHealth} <span className="text-brand-primary text-sm">%</span>
              </h3>
            </div>
            <div className={`p-2.5 rounded-lg ${telemetry.machineHealth > 80 ? 'bg-brand-healthy/15 text-brand-healthy' : telemetry.machineHealth > 50 ? 'bg-brand-warning/15 text-brand-warning' : 'bg-brand-critical/15 text-brand-critical'}`}>
              <Heart className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xxs font-mono text-slate-400">
            <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div 
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  telemetry.machineHealth > 80 ? 'bg-brand-healthy' : telemetry.machineHealth > 50 ? 'bg-brand-warning' : 'bg-brand-critical'
                }`}
                style={{ width: `${telemetry.machineHealth}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Alert Level */}
        <div className="glass-panel p-4 rounded-xl hover:glass-panel-hover">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xxs font-mono text-slate-400 tracking-wider uppercase">Alert Level</p>
              <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold font-mono border mt-3.5 uppercase ${getAlertColor(telemetry.alertLevel)}`}>
                {getAlertLabel(telemetry.alertLevel)}
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-brand-primary/10 text-brand-primary">
              <AlertOctagon className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center text-[10px] font-mono text-slate-500">
            <span>AFFECTED: {telemetry.affectedComponent}</span>
          </div>
        </div>

        {/* Remaining Useful Life */}
        <div className="glass-panel p-4 rounded-xl hover:glass-panel-hover">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xxs font-mono text-slate-400 tracking-wider uppercase">Remaining Useful Life (RUL)</p>
              <h3 className="text-2xl font-bold font-mono mt-1 text-slate-100">
                {telemetry.remainingUsefulLife} <span className="text-slate-400 text-xs">HRS</span>
              </h3>
            </div>
            <div className="p-2.5 rounded-lg bg-brand-primary/10 text-brand-primary">
              <Hourglass className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xxs font-mono text-slate-500">
            <span>Critical Wear Horizon: ~30 days</span>
          </div>
        </div>

        {/* Current Machine State */}
        <div className="glass-panel p-4 rounded-xl hover:glass-panel-hover">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xxs font-mono text-slate-400 tracking-wider uppercase">Machine State</p>
              <h3 className={`text-2xl font-bold font-mono mt-1 ${
                telemetry.currentMachineState === 'Running' ? 'text-brand-healthy glow-text-healthy' : telemetry.currentMachineState === 'Idle' ? 'text-brand-warning' : 'text-brand-critical glow-text-critical'
              }`}>
                {telemetry.currentMachineState.toUpperCase()}
              </h3>
            </div>
            <div className="p-2.5 rounded-lg bg-brand-primary/10 text-brand-primary">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xxs font-mono text-slate-500">
            <span>Operating Hours: {telemetry.operatingHours} hrs</span>
          </div>
        </div>

        {/* Model Version */}
        <div className="glass-panel p-4 rounded-xl hover:glass-panel-hover">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xxs font-mono text-slate-400 tracking-wider uppercase">Model Diagnostics</p>
              <h3 className="text-lg font-bold font-mono mt-2 text-slate-300">
                {telemetry.modelVersion}
              </h3>
            </div>
            <div className="p-2.5 rounded-lg bg-brand-primary/10 text-brand-primary">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-5 flex justify-between items-center text-xxs font-mono text-slate-500">
            <span>Accuracy: {telemetry.modelAccuracy}%</span>
            <span>Edge AI</span>
          </div>
        </div>

      </div>

      {/* CHARTS CONTAINER SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Live Temperature Chart (SVG path glow) */}
        <div className="glass-panel p-5 rounded-xl lg:col-span-2 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-primary via-brand-secondary to-transparent"></div>
          <div className="flex justify-between items-center mb-4">
            <div>
              <h4 className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase">Live Thermal Profile</h4>
              <p className="text-[10px] text-slate-500 font-mono">Real-time update cycle sync (polling at {settings.refreshRate}ms)</p>
            </div>
            <div className="flex items-center space-x-2 text-[10px] font-mono">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-primary animate-ping"></span>
              <span className="text-slate-300 font-bold">LIVE TELEMETRY STREAM</span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={liveChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#00E5FF" stopOpacity={0.0}/>
                  </linearGradient>
                  {/* Neon Glow Filter */}
                  <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.5} />
                <XAxis dataKey="time" stroke="#64748b" fontSize={9} fontFamily="monospace" tickLine={false} />
                <YAxis domain={[20, 110]} stroke="#64748b" fontSize={9} fontFamily="monospace" tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(16, 24, 39, 0.95)', border: '1px solid rgba(0, 229, 255, 0.2)', borderRadius: '8px' }}
                  labelClassName="text-slate-400 font-mono text-[10px]"
                  itemStyle={{ color: '#00E5FF', fontSize: '11px', fontFamily: 'monospace' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="temp" 
                  stroke="#00E5FF" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#colorTemp)" 
                  filter="url(#neonGlow)"
                  name="Temperature"
                  unit="°C"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Health Trend */}
        <div className="glass-panel p-5 rounded-xl">
          <h4 className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase mb-1">Health Trend Analysis</h4>
          <p className="text-[10px] text-slate-500 font-mono mb-4">Calculated index of joint vibrations & thermics</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={healthTrendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.3} />
                <XAxis dataKey="time" stroke="#64748b" fontSize={9} fontFamily="monospace" tick={false} />
                <YAxis domain={[0, 100]} stroke="#64748b" fontSize={9} fontFamily="monospace" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(16, 24, 39, 0.95)', border: '1px solid rgba(0, 229, 255, 0.2)', borderRadius: '8px' }}
                  itemStyle={{ fontSize: '11px', fontFamily: 'monospace' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="health" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  dot={false}
                  name="Health Status"
                  unit="%"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Stats */}
        <div className="glass-panel p-5 rounded-xl">
          <h4 className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase mb-4">Weekly Operational Thermals & Alarm Stats</h4>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.3} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} fontFamily="monospace" />
                <YAxis stroke="#64748b" fontSize={10} fontFamily="monospace" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(16, 24, 39, 0.95)', border: '1px solid rgba(0, 229, 255, 0.2)', borderRadius: '8px' }}
                  itemStyle={{ fontSize: '11px', fontFamily: 'monospace' }}
                />
                <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace', color: '#94a3b8' }} />
                <Bar dataKey="AvgTemp" fill="#3b82f6" name="Average Temp (°C)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="MaxTemp" fill="#ef4444" name="Max Joint Temp (°C)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="AlarmCount" fill="#f59e0b" name="Triggered Alarms" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Daily Stats (Hourly load comparison) */}
        <div className="glass-panel p-5 rounded-xl">
          <h4 className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase mb-4">Daily Motor Load vs Heat Output Correlation</h4>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.3} />
                <XAxis dataKey="hour" stroke="#64748b" fontSize={10} fontFamily="monospace" />
                <YAxis stroke="#64748b" fontSize={10} fontFamily="monospace" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(16, 24, 39, 0.95)', border: '1px solid rgba(0, 229, 255, 0.2)', borderRadius: '8px' }}
                  itemStyle={{ fontSize: '11px', fontFamily: 'monospace' }}
                />
                <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace' }} />
                <Line type="monotone" dataKey="load" stroke="#a855f7" activeDot={{ r: 6 }} name="Motor Load Factor (%)" />
                <Line type="monotone" dataKey="temp" stroke="#22c55e" name="Core Air Temp (°C)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* RECENT EVENTS TABLE */}
      <div className="glass-panel p-5 rounded-xl border border-brand-primary/10">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h4 className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase">Recent Diagnostics Event Log</h4>
            <p className="text-[10px] text-slate-500 font-mono">Edge classifier outputs and system halt history</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold bg-slate-900/40">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Temperature</th>
                <th className="py-3 px-4">AI Classifier Prediction</th>
                <th className="py-3 px-4">Confidence</th>
                <th className="py-3 px-4">State</th>
                <th className="py-3 px-4">Mitigation Action Taken</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {history.slice(0, 8).map((log) => (
                <tr 
                  key={log.id} 
                  className={`hover:bg-slate-800/20 transition-all ${
                    log.alertLevel === 'critical' ? 'bg-brand-critical/5' : log.alertLevel === 'warning' ? 'bg-brand-warning/5' : ''
                  }`}
                >
                  <td className="py-3 px-4 text-slate-400">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </td>
                  <td className={`py-3 px-4 font-bold ${
                    log.alertLevel === 'critical' ? 'text-brand-critical' : log.alertLevel === 'warning' ? 'text-brand-warning' : 'text-slate-300'
                  }`}>
                    {log.temperature} °C
                  </td>
                  <td className="py-3 px-4 text-slate-200">
                    {log.prediction}
                  </td>
                  <td className="py-3 px-4 text-brand-primary font-bold">
                    {log.confidence}%
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      log.machineState === 'Running' ? 'bg-brand-healthy/10 text-brand-healthy border border-brand-healthy/20' : log.machineState === 'Idle' ? 'bg-brand-warning/10 text-brand-warning' : 'bg-brand-critical/10 text-brand-critical border border-brand-critical/20'
                    }`}>
                      {log.machineState}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-400">
                    {log.action}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
