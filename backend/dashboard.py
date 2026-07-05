from fastapi import APIRouter
from data_store import latest_data

router = APIRouter()

@router.get("/api/dashboard")
def dashboard():

    temperature = latest_data["temperature"]
    prediction = latest_data["prediction"]
    confidence = latest_data["confidence"]
    health = latest_data["machineHealth"]
    alert = latest_data["alertLevel"]

    return {
        "liveTemperature": temperature,
        "aiPrediction": prediction,
        "confidenceScore": confidence,
        "machineHealth": health,
        "alertLevel": alert,
        "remainingUsefulLife": 150 if prediction == "Healthy" else 75 if prediction == "Warning" else 10,
        "currentMachineState": "Running" if prediction != "Critical" else "Stopped",
        "modelVersion": "EdgeAI v1.0",
        "operatingHours": 1248,
        "affectedComponent": "Elbow Joint",
        "inferenceTime": 7,
        "modelAccuracy": 99.4,

        "joints": [

            {
                "id": 1,
                "name": "Base Joint",
                "temperature": round(max(25, temperature - 3), 1),
                "status": "healthy",
                "faultProbability": 2
            },

            {
                "id": 2,
                "name": "Shoulder Joint",
                "temperature": round(max(25, temperature - 2), 1),
                "status": "healthy",
                "faultProbability": 3
            },

            {
                "id": 3,
                "name": "Elbow Joint",
                "temperature": temperature,
                "status": alert,
                "faultProbability": confidence
            },

            {
                "id": 4,
                "name": "Wrist Pitch",
                "temperature": round(max(25, temperature - 4), 1),
                "status": "healthy",
                "faultProbability": 1
            },

            {
                "id": 5,
                "name": "Wrist Roll",
                "temperature": round(max(25, temperature - 5), 1),
                "status": "healthy",
                "faultProbability": 1
            }

        ]
    }