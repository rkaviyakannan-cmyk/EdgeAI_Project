import React from 'react';
import { useTwinState } from '../hooks/useTwinState';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import { 
  BrainCircuit, 
  Cpu, 
  Clock, 
  Activity, 
  ShieldCheck, 
  Network,
  ListFilter
} from 'lucide-react';

export const AIInsights: React.FC = () => {
  const { telemetry, history } = useTwinState();

  if (!telemetry) {
    return (
      <div className="flex-1 flex items-center justify-center bg-brand-bg font-mono text-sm text-slate-500">
        LOADING MODEL DIAGNOSTICS...
      </div>
    );
  }

  // Feature Importance data (static placeholder representation)
  const featureImportanceData = [
    { name: 'Joint 3 Thermals', weight: 42, color: '#ef4444' },
    { name: 'Rotor Angular Velocity', weight: 26, color: '#3b82f6' },
    { name: 'Motor Coil Stator Resistance', weight: 16, color: '#a855f7' },
    { name: 'Actuator Torque Feedback', weight: 11, color: '#00e5ff' },
    { name: 'Chamber Intake Air Flow', weight: 5, color: '#22c55e' }
  ];

  // Prediction History Data (slice last 10 ticks for plotting inference history)
  const inferenceHistoryData = [...history].slice(0, 10).reverse().map(h => ({
    time: new Date(h.timestamp).toLocaleTimeString([], { second: '2-digit' }) + 's',
    confidence: h.confidence,
    temperature: h.temperature
  }));

  // Active Experts List (Mixture of Experts architecture details)
  const activeExperts = [
    {
      id: 'e1',
      name: 'Anomaly Stator Classifier (BiLSTM)',
      status: telemetry.alertLevel === 'critical' ? 'Alert Mode' : 'Monitoring',
      role: 'Vibration & structural resonance classification. Runs at 200Hz.',
      accuracy: '99.6%',
      color: telemetry.alertLevel === 'critical' ? 'text-brand-critical' : 'text-brand-healthy'
    },
    {
      id: 'e2',
      name: 'Thermal Regression Predictor',
      status: telemetry.alertLevel !== 'healthy' ? 'Alert Mode' : 'Monitoring',
      role: 'Calibrates thermal drift coefficients based on stator heat grids.',
      accuracy: '99.1%',
      color: telemetry.alertLevel !== 'healthy' ? 'text-brand-warning' : 'text-brand-healthy'
    },
    {
      id: 'e3',
      name: 'RUL Prediction Estimator',
      status: 'Idle (Trigger hourly)',
      role: 'Predicts degradation timeline based on structural bearing cycles.',
      accuracy: '98.5%',
      color: 'text-slate-500'
    }
  ];

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-brand-bg relative industrial-grid-subtle">
      
      {/* HEADER SECTION */}
      <div>
        <h2 className="text-sm font-mono font-bold tracking-wider text-brand-primary uppercase glow-text-primary">Edge AI Model Diagnostics</h2>
        <p className="text-xs text-slate-400 font-mono">Real-time parameters of TensorFlow Lite deep learning inference models</p>
      </div>

      {/* CORE MODEL STATS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="glass-panel p-4 rounded-xl flex flex-col justify-between">
          <span className="text-[10px] text-slate-500 font-mono uppercase">Current Classifier State</span>
          <h3 className="text-sm font-bold text-slate-200 mt-2 font-mono uppercase truncate" title={telemetry.aiPrediction}>
            {telemetry.aiPrediction}
          </h3>
          <div className="mt-4 flex items-center space-x-1.5 text-[10px] font-mono text-slate-500">
            <BrainCircuit className="w-3.5 h-3.5 text-brand-primary" />
            <span>Softmax Output Nodes: 5</span>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl flex flex-col justify-between">
          <span className="text-[10px] text-slate-500 font-mono uppercase">Inference Speed</span>
          <h3 className="text-2xl font-bold text-slate-100 font-mono mt-1">
            {telemetry.inferenceTime} <span className="text-xs text-slate-400">ms</span>
          </h3>
          <div className="mt-4 flex items-center space-x-1.5 text-[10px] font-mono text-slate-500">
            <Clock className="w-3.5 h-3.5 text-brand-primary animate-pulse" />
            <span>STM32/ESP32 execution speed</span>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl flex flex-col justify-between">
          <span className="text-[10px] text-slate-500 font-mono uppercase">Trained Model Accuracy</span>
          <h3 className="text-2xl font-bold text-slate-100 font-mono mt-1">
            {telemetry.modelAccuracy} <span className="text-xs text-slate-400">%</span>
          </h3>
          <div className="mt-4 flex items-center space-x-1.5 text-[10px] font-mono text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-healthy" />
            <span>Cross-validated (ResNet18)</span>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl flex flex-col justify-between">
          <span className="text-[10px] text-slate-500 font-mono uppercase">Model Architecture</span>
          <h3 className="text-sm font-bold text-slate-200 mt-2 font-mono uppercase">
            {telemetry.modelVersion}
          </h3>
          <div className="mt-4 flex items-center space-x-1.5 text-[10px] font-mono text-slate-500">
            <Cpu className="w-3.5 h-3.5 text-brand-primary" />
            <span>Quantization: Int8 enabled</span>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Feature Importance */}
        <div className="glass-panel p-5 rounded-xl lg:col-span-1">
          <h4 className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase mb-4 flex items-center">
            <ListFilter className="w-4 h-4 mr-2 text-brand-primary" />
            Feature Attribution Weights
          </h4>
          <div className="h-64 flex flex-col justify-between">
            <ResponsiveContainer width="100%" height="80%">
              <BarChart 
                layout="vertical" 
                data={featureImportanceData} 
                margin={{ top: 0, right: 10, left: 30, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.2} horizontal={false} />
                <XAxis type="number" stroke="#64748b" fontSize={9} fontFamily="monospace" hide />
                <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={8} fontFamily="monospace" width={80} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(16, 24, 39, 0.95)', border: '1px solid rgba(0, 229, 255, 0.2)', borderRadius: '8px' }}
                  itemStyle={{ fontSize: '10px', fontFamily: 'monospace' }}
                />
                <Bar dataKey="weight" fill="#00E5FF" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <p className="text-[9px] text-slate-500 font-mono leading-normal text-center pt-2 border-t border-slate-800/40">
              Joint 3 heat levels are weighted heavily as a predictor of gearbox mechanical damage bounds.
            </p>
          </div>
        </div>

        {/* Model Inference Confidence Line Chart */}
        <div className="glass-panel p-5 rounded-xl lg:col-span-2">
          <h4 className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase mb-4 flex items-center">
            <Activity className="w-4 h-4 mr-2 text-brand-primary" />
            Confidence Coefficient History vs Temp
          </h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={inferenceHistoryData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.3} />
                <XAxis dataKey="time" stroke="#64748b" fontSize={9} fontFamily="monospace" />
                <YAxis stroke="#64748b" fontSize={9} fontFamily="monospace" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(16, 24, 39, 0.95)', border: '1px solid rgba(0, 229, 255, 0.2)', borderRadius: '8px' }}
                  itemStyle={{ fontSize: '10px', fontFamily: 'monospace' }}
                />
                <Line type="monotone" dataKey="confidence" stroke="#00E5FF" strokeWidth={2} name="Confidence (%)" />
                <Line type="monotone" dataKey="temperature" stroke="#ef4444" strokeWidth={1.5} name="Core Heat (°C)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* ACTIVE EXPERTS NETWORK */}
      <div className="glass-panel p-5 rounded-xl">
        <h4 className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase mb-4 flex items-center">
          <Network className="w-4 h-4 mr-2 text-brand-primary" />
          Neural Mixture of Experts Routing (Gate Network)
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
          {activeExperts.map((exp) => (
            <div key={exp.id} className="p-4 bg-slate-900/60 border border-slate-800 rounded-lg hover:border-slate-700 transition-all flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-slate-200 uppercase text-[11px] tracking-wide">{exp.name}</span>
                  <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded border uppercase border-slate-800 ${exp.color}`}>
                    {exp.status}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-2 leading-normal">
                  {exp.role}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-800/40 mt-4 flex justify-between items-center text-[10px]">
                <span className="text-slate-500">EXPERT CRITICAL THRESHOLD ACCURACY</span>
                <span className="font-bold text-brand-primary">{exp.accuracy}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
export default AIInsights;
