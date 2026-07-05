import React, { useState } from 'react';
import { useTwinState } from '../hooks/useTwinState';
import { 
  ShieldAlert, 
  Activity, 
  Play, 
  CheckSquare, 
  Square,
  HelpCircle
} from 'lucide-react';

export const Maintenance: React.FC = () => {
  const { telemetry, recommendations, causes } = useTwinState();

  // Joint calibration status loaders
  const [calibratingJoint, setCalibratingJoint] = useState<number | null>(null);
  const [purgingVent, setPurgingVent] = useState<boolean>(false);

  // Maintenance Checklist Checklist items
  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>({
    'task-1': false,
    'task-2': false,
    'task-3': false,
    'task-4': false,
    'task-5': false
  });

  const toggleTask = (id: string) => {
    setCheckedTasks(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const startJointCalibration = (id: number) => {
    setCalibratingJoint(id);
    setTimeout(() => setCalibratingJoint(null), 3000);
  };

  const triggerVentPurge = () => {
    setPurgingVent(true);
    setTimeout(() => setPurgingVent(false), 2500);
  };

  if (!telemetry) {
    return (
      <div className="flex-1 flex items-center justify-center bg-brand-bg font-mono text-sm text-slate-500">
        LOADING MAINTENANCE ENGINE...
      </div>
    );
  }

  // Predefined checklist items based on alert state
  const checklistItems = [
    { id: 'task-1', label: 'Verify input cabinet voltage is stable (24V nominal).' },
    { id: 'task-2', label: 'Inspect auxiliary cabinet fan filter for blockages.' },
    { id: 'task-3', label: 'Grease Joint 3 (Elbow) bearing housing using high-temp grease.' },
    { id: 'task-4', label: 'Check for physical motor shaft axial play on Joint 3 and Joint 2.' },
    { id: 'task-5', label: 'Perform manual calibration check of the core temperature sensors.' }
  ];

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-brand-bg relative industrial-grid-subtle">
      
      {/* HEADER */}
      <div>
        <h2 className="text-sm font-mono font-bold tracking-wider text-brand-primary uppercase glow-text-primary">Twin Maintenance Operations</h2>
        <p className="text-xs text-slate-400 font-mono">Calibrate joint drives, audit root diagnostics, and log maintenance tasks</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 font-mono text-xs">
        
        {/* LEFT COLUMN: ACTIVE WORK CHECKS & WIZARDS (2/3 width) */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* INTERACTIVE CALIBRATION WIDGETS */}
          <div className="glass-panel p-5 rounded-xl">
            <h4 className="text-xs font-bold tracking-wider text-slate-300 uppercase mb-4 flex items-center border-b border-slate-800 pb-3">
              <Activity className="w-4 h-4 mr-2 text-brand-primary" />
              Drive Calibration & Auxiliary purges
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Joint Calibration Selection */}
              <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-lg space-y-3">
                <span className="text-[10px] text-slate-500 font-bold uppercase">Joint Homing Sequencer</span>
                <p className="text-[10px] text-slate-400 leading-normal">
                  Triggers low-speed coordinate homing alignment on designated joint drivers.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {[1, 2, 3, 4, 5].map((id) => (
                    <button
                      key={id}
                      onClick={() => startJointCalibration(id)}
                      disabled={calibratingJoint !== null || telemetry.currentMachineState === 'Stopped'}
                      className={`px-3 py-1.5 border rounded text-[10px] flex items-center space-x-1.5 transition-all ${
                        calibratingJoint === id
                          ? 'bg-brand-primary/20 text-brand-primary border-brand-primary/40 animate-pulse'
                          : 'bg-slate-800 border-slate-700 hover:border-slate-600 text-slate-300 disabled:opacity-30'
                      }`}
                    >
                      <Play className="w-3 h-3" />
                      <span>Joint {id}</span>
                    </button>
                  ))}
                </div>
                {calibratingJoint !== null && (
                  <p className="text-[9px] text-brand-primary animate-pulse font-mono">
                    Homing Joint {calibratingJoint} coordinates to zero-pulse bounds...
                  </p>
                )}
              </div>

              {/* Fan Purge purge */}
              <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-lg flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase">Cooling Purge Flush</span>
                  <p className="text-[10px] text-slate-400 leading-normal mt-1">
                    Spins cooling blowers to 100% duty cycle for 10 seconds to blow out heavy factory dust build-ups.
                  </p>
                </div>
                <button
                  onClick={triggerVentPurge}
                  disabled={purgingVent}
                  className={`w-full py-2 border rounded font-bold text-center transition-all ${
                    purgingVent
                      ? 'bg-brand-primary/20 text-brand-primary border-brand-primary/40 animate-pulse'
                      : 'bg-slate-800 border-slate-700 hover:border-slate-600 text-slate-200'
                  }`}
                >
                  {purgingVent ? 'VENT PURGE IN PROGRESS...' : 'TRIGGER BLOWER PURGE'}
                </button>
              </div>

            </div>
          </div>

          {/* TECHNICIAN WORK CHECKLIST */}
          <div className="glass-panel p-5 rounded-xl">
            <h4 className="text-xs font-bold tracking-wider text-slate-300 uppercase mb-4 flex items-center border-b border-slate-800 pb-3">
              <CheckSquare className="w-4 h-4 mr-2 text-brand-primary" />
              PHYSICAL SERVICE COMPLIANCE AUDIT
            </h4>
            <p className="text-[10px] text-slate-400 leading-normal mb-4">
              Service technician must log completion of physical tasks before resetting alert flags in dashboard control.
            </p>
            <div className="space-y-3">
              {checklistItems.map((item) => {
                const isChecked = checkedTasks[item.id];
                return (
                  <button
                    key={item.id}
                    onClick={() => toggleTask(item.id)}
                    className="w-full flex items-start space-x-3 p-3 bg-slate-900/60 hover:bg-slate-900/90 border border-slate-800/80 rounded-lg text-left transition-all"
                  >
                    {isChecked ? (
                      <CheckSquare className="w-4.5 h-4.5 text-brand-primary flex-shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4.5 h-4.5 text-slate-600 flex-shrink-0 mt-0.5" />
                    )}
                    <span className={`text-[11px] leading-relaxed ${isChecked ? 'text-slate-500 line-through' : 'text-slate-300'}`}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-5 pt-3 border-t border-slate-850 flex justify-end font-mono">
              <button 
                onClick={() => setCheckedTasks({
                  'task-1': false, 'task-2': false, 'task-3': false, 'task-4': false, 'task-5': false
                })}
                className="text-[10px] text-slate-400 hover:text-brand-primary hover:underline uppercase"
              >
                Clear All Audit Fields
              </button>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: RECS AND RCA COPY (1/3 width) */}
        <div className="space-y-6">
          
          {/* SYSTEM TRIP AUDIT STATE CARD */}
          <div className="glass-panel p-5 rounded-xl">
            <h4 className="text-xs font-bold tracking-wider text-slate-300 uppercase mb-4 flex items-center">
              <ShieldAlert className="w-4 h-4 mr-2 text-brand-primary" />
              AI RECOMMENDATIONS LOG
            </h4>
            <div className="space-y-3">
              {recommendations.map(rec => (
                <div key={rec.id} className="p-3 bg-slate-900/60 border border-slate-850 rounded-lg flex flex-col space-y-1 hover:border-slate-800 transition-all">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-200 text-[10px] uppercase truncate max-w-[170px]" title={rec.title}>{rec.title}</span>
                    <span className={`text-[8px] font-bold px-1 rounded border ${
                      rec.priority === 'High' ? 'bg-brand-critical/15 text-brand-critical border-brand-critical/20' : rec.priority === 'Medium' ? 'bg-brand-warning/15 text-brand-warning border-brand-warning/20' : 'bg-brand-healthy/15 text-brand-healthy border-brand-healthy/20'
                    }`}>{rec.priority}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal mt-1">{rec.description}</p>
                  <span className="text-[9px] text-slate-500 font-semibold uppercase mt-1">Affected Component: {rec.component}</span>
                </div>
              ))}
            </div>
          </div>

          {/* DETAILED ROOT CAUSES DIAGNOSTICS CARD LIST */}
          <div className="glass-panel p-5 rounded-xl">
            <h4 className="text-xs font-bold tracking-wider text-slate-300 uppercase mb-4 flex items-center">
              <HelpCircle className="w-4 h-4 mr-2 text-brand-primary" />
              RCA Fault Probabilities
            </h4>
            <div className="space-y-3">
              {causes.map(cause => (
                <div key={cause.id} className="p-3 bg-slate-900/60 border border-slate-850 rounded-lg hover:border-slate-800 transition-all">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-200 uppercase text-[10px] truncate max-w-[170px]" title={cause.name}>{cause.name}</span>
                    <span className={`text-[8px] font-bold px-1 rounded border ${
                      cause.severity === 'High' ? 'bg-brand-critical/10 text-brand-critical border-brand-critical/20' : cause.severity === 'Medium' ? 'bg-brand-warning/10 text-brand-warning border-brand-warning/20' : 'bg-brand-secondary/10 text-brand-secondary border-brand-secondary/20'
                    }`}>{cause.severity}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] mt-2.5">
                    <span className="text-slate-500">PROBABILITY MATRIX WEIGHT</span>
                    <span className={`font-bold ${
                      cause.probability > 75 ? 'text-brand-critical' : cause.probability > 40 ? 'text-brand-warning' : 'text-brand-primary'
                    }`}>{cause.probability}%</span>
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
export default Maintenance;
