import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { ApiService } from '../services/api';
import type {
  TwinTelemetry,
  SystemStatus,
  Recommendation,
  CauseAnalysis,
  EventLog
} from '../services/api';

interface SettingsState {
  theme: 'dark' | 'light';
  notificationsEnabled: boolean;
  apiEndpoint: string;
  esp32Ip: string;
  tempThreshold: number;
  healthThreshold: number;
  refreshRate: number;
}

interface TwinContextType {
  telemetry: TwinTelemetry | null;
  systemStatus: SystemStatus | null;
  recommendations: Recommendation[];
  causes: CauseAnalysis[];
  history: EventLog[];
  settings: SettingsState;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  updateSettings: (newSettings: Partial<SettingsState>) => void;
  setSystemState: () => Promise<void>;
  fetchData: () => Promise<void>;
  exportHistoryCSV: () => void;
}

const defaultSettings: SettingsState = {
  theme: 'dark',
  notificationsEnabled: true,
  apiEndpoint: 'http://127.0.0.1:8000',
  esp32Ip: '192.168.1.100',
  tempThreshold: 75,
  healthThreshold: 60,
  refreshRate: 1000
};

const TwinContext = createContext<TwinContextType | undefined>(undefined);

export const TwinProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {

  const [activeTab, setActiveTab] = useState('Dashboard');

  const [settings, setSettings] = useState<SettingsState>(() => {
    const saved = localStorage.getItem("twin_settings");
    return saved ? JSON.parse(saved) : defaultSettings;
  });

  const [telemetry, setTelemetry] = useState<TwinTelemetry | null>(null);
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [causes, setCauses] = useState<CauseAnalysis[]>([]);
  const [history, setHistory] = useState<EventLog[]>([]);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const updateSettings = (newSettings: Partial<SettingsState>) => {

    setSettings(prev => {

      const updated = {
        ...prev,
        ...newSettings
      };

      localStorage.setItem(
        "twin_settings",
        JSON.stringify(updated)
      );

      ApiService.setBaseUrl(updated.apiEndpoint);

      return updated;

    });

  };

  const setSystemState = async () => {
    await fetchData();
  };

  const fetchData = async () => {

    try {

      ApiService.setBaseUrl(settings.apiEndpoint);

      const [
        statusData,
        dashboardData,
        recommendationData,
        historyData,
        causesData
      ] = await Promise.all([
        ApiService.getStatus(),
        ApiService.getDashboard(),
        ApiService.getRecommendations(),
        ApiService.getHistory(),
        ApiService.getCauses()
      ]);

      setSystemStatus(statusData);
      setTelemetry(dashboardData);
      setRecommendations(recommendationData);
      setHistory(historyData);
      setCauses(causesData);

    }
    catch (err) {

      console.error("Backend Error:", err);

    }

  };

  useEffect(() => {

    fetchData();

    const poll = () => {

      timerRef.current = setTimeout(async () => {

        await fetchData();

        poll();

      }, settings.refreshRate);

    };

    poll();

    return () => {

      if (timerRef.current)
        clearTimeout(timerRef.current);

    };

  }, [settings.refreshRate, settings.apiEndpoint]);

  const exportHistoryCSV = () => {

    if (history.length === 0)
      return;

    const headers = [
      "Timestamp",
      "Temperature",
      "Prediction",
      "Confidence",
      "Machine State",
      "Alert Level",
      "Action"
    ];

    const rows = history.map(log => [

      log.timestamp,
      log.temperature,
      `"${log.prediction}"`,
      log.confidence,
      log.machineState,
      log.alertLevel,
      `"${log.action}"`

    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [
        headers.join(","),
        ...rows.map(r => r.join(","))
      ].join("\n");

    const encoded = encodeURI(csvContent);

    const link = document.createElement("a");

    link.setAttribute("href", encoded);

    link.setAttribute(
      "download",
      `history_${new Date().toISOString().slice(0,10)}.csv`
    );

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

  };

  return (

    <TwinContext.Provider
      value={{
        telemetry,
        systemStatus,
        recommendations,
        causes,
        history,
        settings,
        activeTab,
        setActiveTab,
        updateSettings,
        setSystemState,
        fetchData,
        exportHistoryCSV
      }}
    >

      {children}

    </TwinContext.Provider>

  );

};

export const useTwinState = () => {

  const context = useContext(TwinContext);

  if (!context) {

    throw new Error(
      "useTwinState must be used within TwinProvider"
    );

  }

  return context;

};