import tensorflow as tf
import numpy as np
import pandas as pd
import joblib

# ==========================
# Load Scaler
# ==========================

scaler = joblib.load("../model/scaler.pkl")

# ==========================
# Load TensorFlow Lite Model
# ==========================

interpreter = tf.lite.Interpreter(
    model_path="../model/thermal_model.tflite"
)

interpreter.allocate_tensors()

input_details = interpreter.get_input_details()
output_details = interpreter.get_output_details()

# ==========================
# Labels
# ==========================

labels = [
    "Healthy",
    "Warning",
    "Critical"
]

# ==========================
# Prediction Function
# ==========================

def predict_temperature(temp):

    # Create DataFrame with correct feature name
    input_df = pd.DataFrame(
        {
            "temperature": [temp]
        }
    )

    # Normalize using saved scaler
    input_scaled = scaler.transform(input_df)

    input_scaled = np.array(
        input_scaled,
        dtype=np.float32
    )

    # Set input tensor
    interpreter.set_tensor(
        input_details[0]["index"],
        input_scaled
    )

    # Run inference
    interpreter.invoke()

    # Get output
    prediction = interpreter.get_tensor(
        output_details[0]["index"]
    )[0]

    predicted_index = int(np.argmax(prediction))

    confidence = float(prediction[predicted_index]) * 100

    return {
        "temperature": round(temp, 2),
        "prediction": labels[predicted_index],
        "confidence": round(confidence, 2),
        "probabilities": {
            "Healthy": round(float(prediction[0]) * 100, 2),
            "Warning": round(float(prediction[1]) * 100, 2),
            "Critical": round(float(prediction[2]) * 100, 2)
        }
    }