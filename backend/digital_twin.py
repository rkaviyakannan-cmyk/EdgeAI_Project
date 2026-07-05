from fastapi import APIRouter
from data_store import latest_data

router = APIRouter()

@router.get("/api/digital-twin")
def digital_twin():

    temp = latest_data["temperature"]
    prediction = latest_data["prediction"]

    if prediction == "Healthy":
        angles = [15, 30, 45, 60, 75]
        state = "healthy"

    elif prediction == "Warning":
        angles = [10, 20, 30, 40, 50]
        state = "warning"

    else:
        angles = [0, 0, 0, 0, 0]
        state = "critical"

    return {
        "angles": angles,
        "temperatures": [
            round(temp - 3, 1),
            round(temp - 2, 1),
            round(temp, 1),
            round(temp - 4, 1),
            round(temp - 5, 1)
        ],
        "alertState": state
    }