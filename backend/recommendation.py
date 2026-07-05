from fastapi import APIRouter
from data_store import latest_data

router = APIRouter()

@router.get("/api/recommendation")
def recommendation():

    prediction = latest_data["prediction"]

    if prediction == "Healthy":
        return [
            {
                "id": "1",
                "title": "Normal Operation",
                "description": "System is operating normally. Continue monitoring.",
                "priority": "Low",
                "component": "All Joints"
            },
            {
                "id": "2",
                "title": "Routine Maintenance",
                "description": "Perform routine inspection as per maintenance schedule.",
                "priority": "Low",
                "component": "Robot"
            }
        ]

    elif prediction == "Warning":
        return [
            {
                "id": "1",
                "title": "Inspect Cooling Fan",
                "description": "Temperature is increasing. Check cooling fan operation.",
                "priority": "Medium",
                "component": "Cooling System"
            },
            {
                "id": "2",
                "title": "Reduce Load",
                "description": "Reduce robot operating speed until temperature returns to normal.",
                "priority": "Medium",
                "component": "Motor Controller"
            }
        ]

    else:   # Critical
        return [
            {
                "id": "1",
                "title": "Emergency Shutdown",
                "description": "Critical temperature detected. Stop the robot immediately.",
                "priority": "High",
                "component": "Main Controller"
            },
            {
                "id": "2",
                "title": "Inspect Motor",
                "description": "Motor temperature is too high. Inspect the motor, bearings, and cooling system before restarting.",
                "priority": "High",
                "component": "Motor"
            },
            {
                "id": "3",
                "title": "Check Elbow Joint",
                "description": "Possible overheating detected in the elbow joint. Inspect for friction or mechanical blockage.",
                "priority": "High",
                "component": "Elbow Joint"
            }
        ]