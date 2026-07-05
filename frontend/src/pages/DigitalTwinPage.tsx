import React, { useState, useRef } from 'react';
import { useTwinState } from '../hooks/useTwinState';
import { DigitalTwinScene } from '../components/Twin3D/DigitalTwinScene';
import { 
  RotateCcw, 
  Maximize2, 
  AlertTriangle, 
  CheckCircle, 
  StopCircle, 
  Info,
  Thermometer,
  Wrench,
  Gauge
} from 'lucide-react';

export const DigitalTwinPage: React.FC = () => {
  const { 
    telemetry, 
    recommendations, 
    causes, 
    setSystemState
  } = useTwinState();

  const [resetTrigger, setResetTrigger] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleResetCamera = () => {
    setResetTrigger(true);
    setTimeout(() => setResetTrigger(false), 100);
  };

  const handleFullscreen = () => {
    if (containerRef.current) {
      if (!document.fullscreenElement) {
        containerRef.current.requestFullscreen().catch((err) => {
          console.error(`Error attempting to enable fullscreen: ${err.message}`);
        });
      } else {
        document.exitFullscreen();
      }
    }
  };

  if (!telemetry) {
    return (
      <div className="flex-1 flex items-center justify-center bg-brand-bg font-mono text-sm text-slate-500">
        LOADING 3D GEOMETRY CANVAS...
      </div>
    );
  }

  // Get index of the affected joint
  const affectedJointIndex = telemetry.affectedComponent.includes('Joint 3') ? 3 : 0;

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-brand-bg relative industrial-grid-subtle">
      
      {/* SHUTDOWN OVERLAY BANNER */}
      {telemetry.alertLevel === 'critical' && (
        <div className="bg-brand-critical/15 border border-brand-critical/35 p-3 rounded-lg flex items-center justify-between text-xs font-mono text-brand-critical animate-pulse glow-border-critical">
          <div className="flex items-center space-x-2.5">
            <StopCircle className="w-5 h-5 animate-spin" />
            <span><strong>EMERGENCY SHUTDOWN TRIGGERED (THERMAL TRIP)</strong>: ROBOT STOPPED IMMEDIATELY. VERIFY LUBRICATION & FAN RESISTANCE.</span>
          </div>
          <span className="text-[10px] bg-brand-critical/20 px-2 py-0.5 rounded font-bold uppercase">Halt Mode</span>
        </div>
      )}

      {/* TWO PANEL GRID LAYOUT */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: 3D VIEWPORT CANCEL AND OVERLAYS (2/3 width) */}
        <div className="xl:col-span-2 flex flex-col space-y-4">
          
          {/* 3D CANVAS BOX */}
          <div 
            ref={containerRef}
            className="h-[520px] rounded-xl glass-panel relative overflow-hidden flex flex-col justify-between"
          >
            {/* BACKGROUND RADAR OVERLAYS */}
            <div className="absolute inset-0 bg-[#070b1e]/60 pointer-events-none z-0"></div>

            {/* FLOATING TOP UTILITIES */}
            <div className="absolute top-4 left-4 z-10 font-mono space-y-1">
              <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${
                telemetry.alertLevel === 'critical' ? 'bg-brand-critical/10 text-brand-critical border-brand-critical/20' : telemetry.alertLevel === 'warning' ? 'bg-brand-warning/10 text-brand-warning border-brand-warning/20' : 'bg-brand-healthy/10 text-brand-healthy border-brand-healthy/20'
              }`}>
                TWIN STATE: {telemetry.alertLevel.toUpperCase()}
              </span>
              <p className="text-[10px] text-slate-400">Frame Sync: 60 FPS • Shader: Custom Thermal Vertex Map</p>
            </div>

            {/* FLOATING CAM CONTROLS */}
            <div className="absolute bottom-4 left-4 z-10 flex space-x-2 font-mono">
              <button 
                onClick={handleResetCamera}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-900/80 border border-slate-700 hover:border-brand-primary text-slate-300 hover:text-brand-primary text-xs rounded transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Camera</span>
              </button>
              <button 
                onClick={handleFullscreen}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-900/80 border border-slate-700 hover:border-brand-primary text-slate-300 hover:text-brand-primary text-xs rounded transition-all"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Fullscreen</span>
              </button>
            </div>

            {/* FLOATING SIMULATOR OVERRIDES */}
            <div className="absolute top-4 right-4 z-10 bg-slate-900/85 border border-slate-800 p-2.5 rounded-lg font-mono text-[10px] space-y-2 max-w-[170px] shadow-2xl">
              <span className="text-slate-400 font-bold uppercase tracking-wider block border-b border-slate-800 pb-1 text-center">SIM OVERRIDE CONTROLS</span>
              <div className="grid grid-cols-1 gap-1.5">
                <button 
                  onClick={() => setSystemState('healthy')}
                  className={`w-full flex items-center justify-between px-2.5 py-1 rounded text-left ${
                    telemetry.alertLevel === 'healthy' ? 'bg-brand-healthy/20 text-brand-healthy border border-brand-healthy/40' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <span>1. HEALTHY</span>
                  <CheckCircle className="w-3 h-3" />
                </button>
                <button 
                  onClick={() => setSystemState('warning')}
                  className={`w-full flex items-center justify-between px-2.5 py-1 rounded text-left ${
                    telemetry.alertLevel === 'warning' ? 'bg-brand-warning/20 text-brand-warning border border-brand-warning/40' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <span>2. WARNING</span>
                  <AlertTriangle className="w-3 h-3" />
                </button>
                <button 
                  onClick={() => setSystemState('critical')}
                  className={`w-full flex items-center justify-between px-2.5 py-1 rounded text-left ${
                    telemetry.alertLevel === 'critical' ? 'bg-brand-critical/20 text-brand-critical border border-brand-critical/40' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <span>3. CRITICAL</span>
                  <StopCircle className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* ACTUAL R3F THREE.JS CANVAS */}
            <DigitalTwinScene 
              alertState={telemetry.alertLevel}
              affectedJointId={affectedJointIndex}
              resetTrigger={resetTrigger}
            />
          </div>

          {/* LOWER JOINT TEMPERATURE TABLES */}
          <div className="glass-panel p-5 rounded-xl border border-brand-primary/10">
            <h4 className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase mb-3 flex items-center">
              <Thermometer className="w-4 h-4 mr-2 text-brand-primary" />
              Dynamic Joint Temperatures
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5 font-mono text-xs">
              {telemetry.joints.map((joint) => (
                <div 
                  key={joint.id} 
                  className={`p-3 rounded-lg border flex flex-col justify-between hover:bg-slate-800/10 ${
                    joint.status === 'critical' ? 'bg-brand-critical/10 border-brand-critical/30 glow-border-critical' : joint.status === 'warning' ? 'bg-brand-warning/10 border-brand-warning/30 glow-border-warning' : 'bg-slate-900/60 border-slate-800'
                  }`}
                >
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase">{joint.name}</span>
                    <h5 className="font-bold text-slate-200 mt-0.5">{joint.temperature} °C</h5>
                  </div>
                  <div className="mt-2.5 flex justify-between items-center text-[10px]">
                    <span className="text-slate-400">Fault Prob:</span>
                    <span className={joint.status === 'critical' ? 'text-brand-critical font-bold' : joint.status === 'warning' ? 'text-brand-warning font-bold' : 'text-slate-500'}>
                      {joint.faultProbability}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: INDUSTRIAL METRICS, RECOMMENDATIONS AND ROOT CAUSE (1/3 width) */}
        <div className="space-y-6">
          
          {/* THERMAL DIGITAL TWIN PANEL */}
          <div className="glass-panel p-5 rounded-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-brand-primary"></div>
            <h4 className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase mb-4 flex items-center">
              <Gauge className="w-4 h-4 mr-2 text-brand-primary" />
              THERMAL DIGITAL TWIN DATA
            </h4>
            <div className="divide-y divide-slate-800/60 font-mono text-xs space-y-3.5">
              
              <div className="flex justify-between pt-3">
                <span className="text-slate-400">Live Temperature:</span>
                <span className={`font-bold ${telemetry.alertLevel === 'critical' ? 'text-brand-critical' : telemetry.alertLevel === 'warning' ? 'text-brand-warning' : 'text-brand-primary'}`}>
                  {telemetry.liveTemperature} °C
                </span>
              </div>

              <div className="flex justify-between pt-3.5">
                <span className="text-slate-400">Machine Health Index:</span>
                <span className={`font-bold ${
                  telemetry.machineHealth > 80 ? 'text-brand-healthy' : telemetry.machineHealth > 50 ? 'text-brand-warning' : 'text-brand-critical'
                }`}>{telemetry.machineHealth}%</span>
              </div>

              <div className="flex justify-between pt-3.5">
                <span className="text-slate-400">AI Fault Classification:</span>
                <span className="font-bold text-slate-200 text-right uppercase text-[10px] leading-tight max-w-[160px]">
                  {telemetry.aiPrediction}
                </span>
              </div>

              <div className="flex justify-between pt-3.5">
                <span className="text-slate-400">Classifier Confidence:</span>
                <span className="font-bold text-brand-primary">{telemetry.confidenceScore}%</span>
              </div>

              <div className="flex justify-between pt-3.5">
                <span className="text-slate-400">Remaining Useful Life (RUL):</span>
                <span className="font-bold text-slate-200">{telemetry.remainingUsefulLife} Hours</span>
              </div>

              <div className="flex justify-between pt-3.5">
                <span className="text-slate-400">Affected Component:</span>
                <span className={`font-bold ${telemetry.alertLevel !== 'healthy' ? 'text-brand-critical' : 'text-slate-400'}`}>
                  {telemetry.affectedComponent.toUpperCase()}
                </span>
              </div>

              <div className="flex justify-between pt-3.5">
                <span className="text-slate-400">Engine Run Time:</span>
                <span className="font-bold text-slate-300">{telemetry.operatingHours} Hours</span>
              </div>

              <div className="flex justify-between pt-3.5">
                <span className="text-slate-400">Machine state:</span>
                <span className={`font-bold ${
                  telemetry.currentMachineState === 'Running' ? 'text-brand-healthy' : telemetry.currentMachineState === 'Idle' ? 'text-brand-warning' : 'text-brand-critical'
                }`}>{telemetry.currentMachineState.toUpperCase()}</span>
              </div>

            </div>
          </div>

          {/* ROOT CAUSE ANALYSIS (RCA) PANEL */}
          <div className="glass-panel p-5 rounded-xl">
            <h4 className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase mb-4 flex items-center">
              <Info className="w-4 h-4 mr-2 text-brand-primary" />
              AI Root Cause Diagnostics
            </h4>
            <div className="space-y-3 font-mono text-xs">
              {causes.slice(0, 4).map((cause) => (
                <div key={cause.id} className="p-3 bg-slate-900/60 border border-slate-800 rounded-lg hover:border-slate-700 transition-all">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-slate-200 text-[11px] uppercase tracking-wide truncate max-w-[180px]" title={cause.name}>
                      {cause.name}
                    </span>
                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                      cause.severity === 'High' ? 'bg-brand-critical/15 text-brand-critical border border-brand-critical/10' : cause.severity === 'Medium' ? 'bg-brand-warning/15 text-brand-warning border border-brand-warning/10' : 'bg-brand-secondary/15 text-brand-secondary border border-brand-secondary/10'
                    }`}>
                      {cause.severity}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal mb-2">
                    {cause.description}
                  </p>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-500">PROBABILITY</span>
                    <span className={`font-bold ${
                      cause.probability > 70 ? 'text-brand-critical' : cause.probability > 40 ? 'text-brand-warning' : 'text-brand-primary'
                    }`}>
                      {cause.probability}%
                    </span>
                  </div>
                  {/* Probability Micro Bar */}
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1">
                    <div 
                      className={`h-1.5 rounded-full ${
                        cause.probability > 70 ? 'bg-brand-critical' : cause.probability > 40 ? 'bg-brand-warning' : 'bg-brand-primary'
                      }`}
                      style={{ width: `${cause.probability}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* INTELLIGENT MAINTENANCE RECOMMENDATIONS */}
          <div className="glass-panel p-5 rounded-xl">
            <h4 className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase mb-4 flex items-center">
              <Wrench className="w-4 h-4 mr-2 text-brand-primary" />
              INTELLIGENT RECOMMENDATIONS
            </h4>
            <div className="space-y-3 font-mono text-xs">
              {recommendations.map((rec) => (
                <div key={rec.id} className="p-3 bg-slate-900/60 border border-slate-800 rounded-lg hover:border-slate-700 transition-all flex items-start space-x-2.5">
                  <div className={`p-1.5 rounded bg-brand-primary/10 text-brand-primary mt-0.5 ${
                    rec.priority === 'High' ? 'bg-brand-critical/10 text-brand-critical' : rec.priority === 'Medium' ? 'bg-brand-warning/10 text-brand-warning' : 'bg-brand-primary/10 text-brand-primary'
                  }`}>
                    <Wrench className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-200 text-[11px] uppercase">{rec.title}</span>
                      <span className={`text-[8px] font-bold px-1 py-0.2 rounded border ${
                        rec.priority === 'High' ? 'bg-brand-critical/10 text-brand-critical border-brand-critical/20' : rec.priority === 'Medium' ? 'bg-brand-warning/10 text-brand-warning border-brand-warning/20' : 'bg-brand-healthy/10 text-brand-healthy border-brand-healthy/20'
                      }`}>
                        {rec.priority}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                      {rec.description}
                    </p>
                    <span className="text-[9px] text-brand-primary/80 mt-1.5 block uppercase">Target: {rec.component}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
export default DigitalTwinPage;
