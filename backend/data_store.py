from datetime import datetime

# =====================================
# Latest Live Sensor Data
# =====================================

latest_data = {
    "temperature": 0.0,
    "prediction": "Healthy",
    "confidence": 100.0,
    "machineHealth": 100,
    "alertLevel": "healthy",
    "timestamp": datetime.now().isoformat()
}

# =====================================
# Prediction History
# =====================================

history = []

# =====================================
# Update Latest Data
# =====================================

def update_latest_data(temperature, prediction, confidence):

    if prediction == "Healthy":
        health = 100
        alert = "healthy"

    elif prediction == "Warning":
        health = 70
        alert = "warning"

    else:
        health = 30
        alert = "critical"

    latest_data["temperature"] = round(temperature, 2)
    latest_data["prediction"] = prediction
    latest_data["confidence"] = round(confidence, 2)
    latest_data["machineHealth"] = health
    latest_data["alertLevel"] = alert
    latest_data["timestamp"] = datetime.now().isoformat()

    history.insert(0, {
        "id": str(len(history) + 1),
        "timestamp": latest_data["timestamp"],
        "temperature": latest_data["temperature"],
        "prediction": prediction,
        "confidence": round(confidence, 2),
        "machineState": "Running" if prediction != "Critical" else "Stopped",
        "alertLevel": alert,
        "action":
            "Normal Operation" if prediction == "Healthy"
            else "Inspect Cooling System" if prediction == "Warning"
            else "Emergency Shutdown"
    })

    if len(history) > 100:
        history.pop()