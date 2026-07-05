from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from predictor import predict_temperature

from dashboard import router as dashboard_router
from status import router as status_router
from history import router as history_router
from recommendation import router as recommendation_router
from digital_twin import router as digital_twin_router

from data_store import update_latest_data

app = FastAPI()

# =====================================
# Allow React Frontend
# =====================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =====================================
# Register Routers
# =====================================

app.include_router(dashboard_router)
app.include_router(status_router)
app.include_router(history_router)
app.include_router(recommendation_router)
app.include_router(digital_twin_router)

# =====================================
# Request Model
# =====================================

class TemperatureInput(BaseModel):
    temperature: float

# =====================================
# Home
# =====================================

@app.get("/")
def home():
    return {
        "message": "Edge AI Backend Running"
    }

# =====================================
# Prediction API
# =====================================

@app.post("/predict")
def predict(data: TemperatureInput):

    result = predict_temperature(data.temperature)

    update_latest_data(
        temperature=data.temperature,
        prediction=result["prediction"],
        confidence=result["confidence"]
    )

    return {
        "temperature": round(data.temperature, 2),
        "prediction": result["prediction"],
        "confidence": result["confidence"],
        "status": "Success"
    }