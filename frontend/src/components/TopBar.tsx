import React, { useState, useEffect } from 'react';
import { useTwinState } from '../hooks/useTwinState';
import { 
  Bell, 
  User, 
  Wifi, 
  Cpu, 
  Activity,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';

export const TopBar: React.FC = () => {
  const { systemStatus, telemetry, settings, fetchData } = useTwinState();
  const [timeStr, setTimeStr] = useState<string>('');
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Digital Clock
  useEffect(() => {
    const updateTime = () => {
      const date = new Date();
      setTimeStr(date.toISOString().replace('T', ' ').slice(0, 19));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const triggerForceRefresh = async () => {
    setIsRefreshing(true);
    await fetchData();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // Build notifications list dynamically based on alert level
  const getNotifications = () => {
    const list = [];
    if (telemetry) {
      if (telemetry.alertLevel === 'critical') {
        list.push({
          id: '1',
          type: 'error',
          msg: `CRITICAL ALERT: Joint 3 temperature at ${telemetry.joints[2].temperature}°C! Shutting down system.`,
          time: 'Just now'
        });
      } else if (telemetry.alertLevel === 'warning') {
        list.push({
          id: '2',
          type: 'warning',
          msg: `WARNING: Joint 3 temperature has exceeded threshold (${telemetry.joints[2].temperature}°C > ${settings.tempThreshold}°C). Speed throttled.`,
          time: 'Just now'
        });
      }
    }
    
    // Default system diagnostics messages
    list.push({
      id: '3',
      type: 'info',
      msg: 'TFLite inference running at 2.4 GFLOPS on edge hardware.',
      time: '12m ago'
    });
    list.push({
      id: '4',
      type: 'info',
      msg: 'ESP32 MQTT handshake initialized successfully.',
      time: '1h ago'
    });
    return list;
  };

  const notificationList = getNotifications();
  const hasAlerts = telemetry && telemetry.alertLevel !== 'healthy';

  return (
    <header className="h-16 glass-panel border-b border-brand-primary/10 flex items-center justify-between px-6 select-none z-10">
      
      {/* PROJECT TITLE */}
      <div className="flex items-center space-x-3">
        <span className="text-brand-primary font-bold text-base tracking-wider uppercase glow-text-primary">
          Edge AI Thermal Digital Twin
        </span>
        <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-brand-primary/10 text-brand-primary border border-brand-primary/30 font-mono">
          STATION-01
        </span>
      </div>

      {/* RIGHT METADATA AND CONTROLS */}
      <div className="flex items-center space-x-6">
        
        {/* HARDWARE STATUS LIGHTS */}
        <div className="hidden lg:flex items-center space-x-4 border-r border-slate-800 pr-6 font-mono text-[11px]">
          
          {/* ESP32 */}
          <div className="flex items-center space-x-2">
            <Wifi className={`w-4 h-4 ${systemStatus?.esp32 === 'connected' ? 'text-brand-healthy' : 'text-brand-critical animate-pulse'}`} />
            <span className="text-slate-400">ESP32:</span>
            <span className={systemStatus?.esp32 === 'connected' ? 'text-brand-healthy' : 'text-brand-critical'}>
              {systemStatus?.esp32 === 'connected' ? 'CONNECTED' : 'OFFLINE'}
            </span>
          </div>

          {/* AI MODEL */}
          <div className="flex items-center space-x-2">
            <Cpu className={`w-4 h-4 ${systemStatus?.model === 'active' ? 'text-brand-healthy' : systemStatus?.model === 'degraded' ? 'text-brand-warning animate-pulse' : 'text-brand-critical'}`} />
            <span className="text-slate-400">MODEL:</span>
            <span className={systemStatus?.model === 'active' ? 'text-brand-healthy' : systemStatus?.model === 'degraded' ? 'text-brand-warning' : 'text-brand-critical'}>
              {systemStatus?.model === 'active' ? 'ACTIVE' : systemStatus?.model === 'degraded' ? 'DEGRADED' : 'INACTIVE'}
            </span>
          </div>

          {/* TEMPERATURE PROBE */}
          <div className="flex items-center space-x-2">
            <Activity className={`w-4 h-4 ${systemStatus?.sensor === 'connected' ? 'text-brand-healthy' : 'text-brand-critical animate-pulse'}`} />
            <span className="text-slate-400">TEMP SENSOR:</span>
            <span className={systemStatus?.sensor === 'connected' ? 'text-brand-healthy' : 'text-brand-critical'}>
              {systemStatus?.sensor === 'connected' ? 'CONNECTED' : 'ERROR'}
            </span>
          </div>

        </div>

        {/* CLOCK */}
        <div className="font-mono text-xs text-slate-300 bg-slate-900/60 border border-slate-800/80 px-3.5 py-1.5 rounded-lg">
          {timeStr || '-----'}
        </div>

        {/* FORCE SYNC REFRESH */}
        <button 
          onClick={triggerForceRefresh}
          title="Force Sync Telemetry"
          className="text-slate-400 hover:text-brand-primary p-1.5 rounded-lg hover:bg-slate-800/40 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-brand-primary' : ''}`} />
        </button>

        {/* NOTIFICATIONS BELL */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className={`p-2 rounded-lg hover:bg-slate-800/40 text-slate-400 hover:text-slate-200 transition-all ${
              hasAlerts ? 'text-brand-warning bg-brand-warning/5 border border-brand-warning/20' : ''
            }`}
          >
            <Bell className={`w-4 h-4 ${hasAlerts ? 'animate-bounce' : ''}`} />
            {notificationList.length > 0 && (
              <span className={`absolute top-0 right-0 w-2 h-2 rounded-full ${
                hasAlerts ? 'bg-brand-critical animate-ping' : 'bg-brand-secondary'
              }`}></span>
            )}
          </button>

          {/* NOTIFICATION PANEL DRAWER */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 glass-panel rounded-lg shadow-2xl overflow-hidden z-50 animate-fade-in border border-brand-primary/20">
              <div className="px-4 py-3 bg-brand-bg/90 border-b border-brand-primary/10 flex justify-between items-center">
                <span className="text-xs font-bold font-mono tracking-wider text-slate-200">SYSTEM NOTIFICATIONS</span>
                <span className="text-[10px] text-slate-400 font-mono">{notificationList.length} total</span>
              </div>
              <div className="max-h-60 overflow-y-auto divide-y divide-slate-800/60">
                {notificationList.map(notif => (
                  <div key={notif.id} className="p-3 text-xs flex space-x-2.5 hover:bg-slate-800/20 transition-all">
                    {notif.type === 'error' && <AlertTriangle className="w-4 h-4 text-brand-critical flex-shrink-0" />}
                    {notif.type === 'warning' && <AlertTriangle className="w-4 h-4 text-brand-warning flex-shrink-0" />}
                    {notif.type === 'info' && <Cpu className="w-4 h-4 text-brand-primary flex-shrink-0" />}
                    <div>
                      <p className="text-slate-300 leading-normal">{notif.msg}</p>
                      <span className="text-[9px] text-slate-500 font-mono mt-1 block">{notif.time}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-2 bg-brand-bg/90 border-t border-brand-primary/10 text-center">
                <button 
                  onClick={() => setShowNotifications(false)}
                  className="text-[10px] text-brand-primary font-mono hover:underline uppercase"
                >
                  Close Panel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* USER PROFILE AVATAR */}
        <div className="flex items-center space-x-2.5 pl-2 border-l border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-brand-primary/10 border border-brand-primary/30 flex items-center justify-center text-brand-primary">
            <User className="w-4 h-4 text-brand-primary" />
          </div>
          <div className="hidden xl:block text-left">
            <p className="text-xs font-medium text-slate-200">S. Rangan</p>
            <p className="text-[9px] font-mono text-slate-500">SYSTEM ENGINEER</p>
          </div>
        </div>

      </div>
    </header>
  );
};
export default TopBar;
