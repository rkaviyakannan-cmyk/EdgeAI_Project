import React from 'react';
import { useTwinState } from '../hooks/useTwinState';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, Line
} from 'recharts';
import { 
  TrendingUp, 
  BarChart3, 
  PieChart as PieIcon, 
  Calendar, 
  Download, 
  FileSpreadsheet,
  AlertOctagon
} from 'lucide-react';

export const Analytics: React.FC = () => {
  const { history, telemetry } = useTwinState();

  const alertsCount = history.filter(h => h.alertLevel !== 'healthy').length;
  const avgTemp = history.length > 0 
    ? (history.reduce((sum, h) => sum + h.temperature, 0) / history.length).toFixed(1) 
    : '43.8';

  // 1. Temperature Distribution (Histogram buckets: 30-45, 45-60, 60-75, 75-90, 90-105)
  const tempDistributionData = [
    { range: '30-45°C', count: 32, label: 'Nominal' },
    { range: '45-60°C', count: 12, label: 'Warm' },
    { range: '60-75°C', count: 4, label: 'Throttled' },
    { range: '75-90°C', count: 2, label: 'Warning' },
    { range: '90°C+', count: 1, label: 'Critical' }
  ];

  // 2. Prediction Distribution (Pie Chart)
  const predictionDistributionData = [
    { name: 'Normal Oper.', value: 85, color: '#22c55e' },
    { name: 'Fan Glitch', value: 8, color: '#f59e0b' },
    { name: 'Bearing Friction', value: 5, color: '#3b82f6' },
    { name: 'Thermal Overload', value: 2, color: '#ef4444' }
  ];

  // 3. Fault Frequency by Joint (Bar Chart)
  const jointFaultFreqData = [
    { name: 'Base J1', count: 1, label: 'Structural' },
    { name: 'Shoulder J2', count: 3, label: 'Actuator' },
    { name: 'Elbow J3', count: 18, label: 'Thermal Duty' },
    { name: 'Wrist Pitch J4', count: 2, label: 'Cable Wear' },
    { name: 'Wrist Roll J5', count: 0, label: 'Grip Unit' }
  ];

  // 4. Remaining Useful Life Trend (Simulation of wear over 6 months)
  const rulTrendData = [
    { cycle: 'Cycle 100', rul: 180, health: 98 },
    { cycle: 'Cycle 200', rul: 162, health: 96 },
    { cycle: 'Cycle 300', rul: 145, health: 94 },
    { cycle: 'Cycle 400', rul: 122, health: 91 },
    { cycle: 'Cycle 500', rul: 110, health: 88 },
    { cycle: 'Cycle 600', rul: 94, health: 82 },
    { cycle: 'Cycle 700', rul: 78, health: 76 },
    { cycle: 'Cycle 800', rul: 52, health: 68 }, // anomaly point
    { cycle: 'Cycle 900', rul: 48, health: 71 }  // post calibration
  ];


  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-brand-bg relative industrial-grid-subtle">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
        <div>
          <h2 className="text-sm font-mono font-bold tracking-wider text-brand-primary uppercase glow-text-primary">Twin Analytics Platform</h2>
          <p className="text-xs text-slate-400 font-mono">Statistical diagnostic reports and historical wear trend mappings</p>
        </div>
        <div className="flex items-center space-x-2.5">
          <button className="flex items-center space-x-1.5 px-3.5 py-2 bg-slate-900 border border-slate-800 hover:border-brand-primary rounded text-xs font-mono text-slate-300 hover:text-brand-primary transition-all">
            <Calendar className="w-3.5 h-3.5" />
            <span>Range: Last 30 Days</span>
          </button>
          <button className="flex items-center space-x-1.5 px-3.5 py-2 bg-brand-primary/10 border border-brand-primary/30 hover:bg-brand-primary/20 rounded text-xs font-mono text-brand-primary transition-all">
            <Download className="w-3.5 h-3.5" />
            <span>Generate PDF Report</span>
          </button>
        </div>
      </div>

      {/* TOP ANALYTICS KPI OVERVIEW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel p-4 rounded-xl flex items-center justify-between">
          <div className="font-mono text-xs">
            <span className="text-slate-400">TOTAL RECORDED ALERTS</span>
            <h3 className="text-xl font-bold mt-1 text-slate-200">{alertsCount} Operations</h3>
          </div>
          <AlertOctagon className="w-8 h-8 text-brand-warning opacity-70" />
        </div>
        <div className="glass-panel p-4 rounded-xl flex items-center justify-between">
          <div className="font-mono text-xs">
            <span className="text-slate-400">AVERAGE CORE TEMPERATURE</span>
            <h3 className="text-xl font-bold mt-1 text-brand-primary">{avgTemp} °C</h3>
          </div>
          <TrendingUp className="w-8 h-8 text-brand-primary opacity-70" />
        </div>
        <div className="glass-panel p-4 rounded-xl flex items-center justify-between">
          <div className="font-mono text-xs">
            <span className="text-slate-400">SYSTEM MEAN TIME BETWEEN FAILURES</span>
            <h3 className="text-xl font-bold mt-1 text-brand-healthy">
              {telemetry ? (telemetry.operatingHours * 1.5).toFixed(1) : '742.5'} Hours
            </h3>
          </div>
          <BarChart3 className="w-8 h-8 text-brand-healthy opacity-70" />
        </div>
      </div>

      {/* CHARTS CONTAINER GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Temperature Distribution */}
        <div className="glass-panel p-5 rounded-xl">
          <h4 className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase mb-4 flex items-center">
            <BarChart3 className="w-4 h-4 mr-2 text-brand-primary" />
            Temperature Distribution (Hist)
          </h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tempDistributionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.3} />
                <XAxis dataKey="range" stroke="#64748b" fontSize={10} fontFamily="monospace" />
                <YAxis stroke="#64748b" fontSize={10} fontFamily="monospace" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(16, 24, 39, 0.95)', border: '1px solid rgba(0, 229, 255, 0.2)', borderRadius: '8px' }}
                  itemStyle={{ fontSize: '11px', fontFamily: 'monospace' }}
                />
                <Bar dataKey="count" fill="#00E5FF" radius={[4, 4, 0, 0]} name="Recorded Ticks" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Prediction Distribution (Anomaly breakdown) */}
        <div className="glass-panel p-5 rounded-xl flex flex-col justify-between">
          <h4 className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase mb-4 flex items-center">
            <PieIcon className="w-4 h-4 mr-2 text-brand-primary" />
            Anomaly Classification Share
          </h4>
          <div className="flex flex-col sm:flex-row items-center justify-around h-64">
            <div className="w-44 h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={predictionDistributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {predictionDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(16, 24, 39, 0.95)', border: '1px solid rgba(0, 229, 255, 0.2)', borderRadius: '8px' }}
                    itemStyle={{ fontSize: '11px', fontFamily: 'monospace' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="font-mono text-xs space-y-2 mt-4 sm:mt-0">
              {predictionDistributionData.map((entry) => (
                <div key={entry.name} className="flex items-center space-x-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }}></span>
                  <span className="text-slate-400">{entry.name}:</span>
                  <span className="font-bold text-slate-200">{entry.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Fault Frequency by Joint */}
        <div className="glass-panel p-5 rounded-xl">
          <h4 className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase mb-4 flex items-center">
            <BarChart3 className="w-4 h-4 mr-2 text-brand-primary" />
            Historic Anomaly Triggers by Actuator Node
          </h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={jointFaultFreqData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.3} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} fontFamily="monospace" />
                <YAxis stroke="#64748b" fontSize={10} fontFamily="monospace" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(16, 24, 39, 0.95)', border: '1px solid rgba(0, 229, 255, 0.2)', borderRadius: '8px' }}
                  itemStyle={{ fontSize: '11px', fontFamily: 'monospace' }}
                />
                <Bar dataKey="count" fill="#ef4444" radius={[4, 4, 0, 0]} name="Anomaly Triggers" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Remaining Useful Life Trend */}
        <div className="glass-panel p-5 rounded-xl">
          <h4 className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase mb-4 flex items-center">
            <TrendingUp className="w-4 h-4 mr-2 text-brand-primary" />
            Remaining Useful Life Degradation Curve (Cycle wear)
          </h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rulTrendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRUL" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.3} />
                <XAxis dataKey="cycle" stroke="#64748b" fontSize={10} fontFamily="monospace" />
                <YAxis stroke="#64748b" fontSize={10} fontFamily="monospace" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(16, 24, 39, 0.95)', border: '1px solid rgba(0, 229, 255, 0.2)', borderRadius: '8px' }}
                  itemStyle={{ fontSize: '11px', fontFamily: 'monospace' }}
                />
                <Area type="monotone" dataKey="rul" stroke="#3b82f6" fillOpacity={1} fill="url(#colorRUL)" name="RUL (Hours)" />
                <Line type="monotone" dataKey="health" stroke="#22c55e" name="Health (%)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* MONTHLY / WEEKLY EXPORTS LOGS */}
      <div className="glass-panel p-5 rounded-xl">
        <h4 className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase mb-4 flex items-center">
          <FileSpreadsheet className="w-4 h-4 mr-2 text-brand-primary" />
          SYSTEM DIAGNOSTICS MONTHLY REPORT DIGESTS
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
          
          <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-lg flex justify-between items-center hover:border-slate-700 transition-all">
            <div>
              <span className="text-[10px] text-slate-500">JUNE 2026 OVERALL SUMMARY</span>
              <h5 className="font-bold text-slate-200 mt-0.5">MTBF 730 Hours • 0 Emergency Stops</h5>
              <p className="text-[9px] text-slate-400 mt-1">Normal wear degradation on Joint 3 elbow assembly.</p>
            </div>
            <button className="p-2 bg-slate-800 hover:bg-slate-700 hover:text-brand-primary rounded transition-all text-slate-400">
              <Download className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-lg flex justify-between items-center hover:border-slate-700 transition-all">
            <div>
              <span className="text-[10px] text-slate-500">MAY 2026 OVERALL SUMMARY</span>
              <h5 className="font-bold text-slate-200 mt-0.5">MTBF 640 Hours • 2 Critical Trips</h5>
              <p className="text-[9px] text-slate-400 mt-1">Cooling fan driver component replacement report included.</p>
            </div>
            <button className="p-2 bg-slate-800 hover:bg-slate-700 hover:text-brand-primary rounded transition-all text-slate-400">
              <Download className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>

    </div>
  );
};
export default Analytics;
