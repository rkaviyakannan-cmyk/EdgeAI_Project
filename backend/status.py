from fastapi import APIRouter
from data_store import latest_data

router = APIRouter()

@router.get("/api/status")
def status():

    prediction = latest_data["prediction"]

    return {
        "esp32": "connected",
        "model": "active",
        "sensor": "connected",
        "prediction": prediction,
        "temperature": latest_data["temperature"],
        "confidence": latest_data["confidence"],
        "lastUpdate": latest_data["timestamp"]
    }