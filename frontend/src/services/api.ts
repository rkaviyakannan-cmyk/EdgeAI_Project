// Edge AI Thermal Digital Twin API Service

export interface JointStatus {
  id: number;
  name: string;
  temperature: number;
  status: 'healthy' | 'warning' | 'critical';
  faultProbability: number;
}

export interface TwinTelemetry {
  liveTemperature: number;
  aiPrediction: string;
  confidenceScore: number;
  machineHealth: number;
  alertLevel: 'healthy' | 'warning' | 'critical';
  remainingUsefulLife: number; // in hours
  currentMachineState: 'Running' | 'Idle' | 'Stopped';
  modelVersion: string;
  operatingHours: number;
  joints: JointStatus[];
  affectedComponent: string;
  inferenceTime: number; // in ms
  modelAccuracy: number;
}

export interface SystemStatus {
  esp32: 'connected' | 'disconnected';
  model: 'active' | 'degraded' | 'inactive';
  sensor: 'connected' | 'disconnected';
}

export interface EventLog {
  id: string;
  timestamp: string;
  temperature: number;
  prediction: string;
  confidence: number;
  machineState: 'Running' | 'Idle' | 'Stopped';
  alertLevel: 'healthy' | 'warning' | 'critical';
  action: string;
}

export interface CauseAnalysis {
  id: string;
  name: string;
  severity: 'Low' | 'Medium' | 'High';
  probability: number;
  description: string;
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  component: string;
}

// ======================================
// Edge AI API Service
// ======================================

export const ApiService = {

  baseUrl: "http://127.0.0.1:8000",

  isMock: false,

  setBaseUrl(url: string) {
    this.baseUrl = url;
    this.isMock = false;
  },

  // ======================================
  // GET SYSTEM STATUS
  // ======================================

  async getStatus(): Promise<SystemStatus> {

    const response = await fetch(
      `${this.baseUrl}/api/status`
    );

    if (!response.ok)
      throw new Error("Status API Error");

    return await response.json();
  },

  // ======================================
  // GET DASHBOARD
  // ======================================

  async getDashboard(): Promise<TwinTelemetry> {

    const response = await fetch(
      `${this.baseUrl}/api/dashboard`
    );

    if (!response.ok)
      throw new Error("Dashboard API Error");

    return await response.json();
  },

   // ======================================
  // GET HISTORY
  // ======================================

  async getHistory(): Promise<EventLog[]> {

    const response = await fetch(
      `${this.baseUrl}/api/history`
    );

    if (!response.ok)
      throw new Error("History API Error");

    return await response.json();
  },

  // ======================================
  // POST PREDICTION
  // ======================================

  async predict(features: {
    temp: number;
    speed: number;
    load: number;
  }): Promise<{
    prediction: string;
    confidence: number;
  }> {

    const response = await fetch(
      `${this.baseUrl}/predict`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          temperature: features.temp
        })
      }
    );

    if (!response.ok)
      throw new Error("Prediction API Error");

    return await response.json();
  },

  // ======================================
  // GET RECOMMENDATIONS
  // ======================================

  async getRecommendations(): Promise<Recommendation[]> {

    const response = await fetch(
      `${this.baseUrl}/api/recommendation`
    );

    if (!response.ok)
      throw new Error("Recommendation API Error");

    return await response.json();
  },

  // ======================================
  // GET DIGITAL TWIN
  // ======================================

  async getDigitalTwin(): Promise<{
    angles: number[];
    temperatures: number[];
    alertState: string;
  }> {

    const response = await fetch(
      `${this.baseUrl}/api/digital-twin`
    );

    if (!response.ok)
      throw new Error("Digital Twin API Error");

    return await response.json();
  },

  // ======================================
  // GET CAUSE ANALYSIS
  // ======================================

  async getCauses(): Promise<CauseAnalysis[]> {

    const response = await fetch(
      `${this.baseUrl}/api/dashboard`
    );

    if (!response.ok)
      throw new Error("Dashboard API Error");

    const dashboard = await response.json();

    const causes: CauseAnalysis[] = [];

    if (dashboard.alertLevel === "healthy") {

      causes.push({
        id: "1",
        name: "Normal Operation",
        severity: "Low",
        probability: 5,
        description: "Robot is operating within the normal temperature range."
      });

    } else if (dashboard.alertLevel === "warning") {

      causes.push({
        id: "1",
        name: "Cooling Fan Inefficiency",
        severity: "Medium",
        probability: 70,
        description: "Temperature is increasing. Cooling efficiency may be reduced."
      });

      causes.push({
        id: "2",
        name: "Mechanical Friction",
        severity: "Medium",
        probability: 60,
        description: "Joint friction may be causing additional heat."
      });

    } else {

      causes.push({
        id: "1",
        name: "Critical Overheating",
        severity: "High",
        probability: 99,
        description: "Immediate shutdown recommended."
      });

      causes.push({
        id: "2",
        name: "Motor Failure",
        severity: "High",
        probability: 90,
        description: "Motor damage is likely if operation continues."
      });

    }

    return causes;

  }

};

