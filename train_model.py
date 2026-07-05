import pandas as pd
import tensorflow as tf
import joblib

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

# ==========================
# Load Dataset
# ==========================

df = pd.read_csv("dataset/temperature_predictive_maintenance_dataset.csv")

# Convert labels to numbers
label_map = {
    "Healthy": 0,
    "Warning": 1,
    "Critical": 2
}

df["status"] = df["status"].map(label_map)

# Input and Output
X = df[["temperature"]]
y = df["status"]

# ==========================
# Split Dataset
# ==========================

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42
)

# ==========================
# Normalize
# ==========================

scaler = StandardScaler()

X_train = scaler.fit_transform(X_train)
X_test = scaler.transform(X_test)

# Save scaler
joblib.dump(scaler, "model/scaler.pkl")

print("Scaler saved successfully!")

# ==========================
# Build Neural Network
# ==========================

model = tf.keras.Sequential([
    tf.keras.layers.Input(shape=(1,)),
    tf.keras.layers.Dense(16, activation="relu"),
    tf.keras.layers.Dense(8, activation="relu"),
    tf.keras.layers.Dense(3, activation="softmax")
])

# ==========================
# Compile Model
# ==========================

model.compile(
    optimizer="adam",
    loss="sparse_categorical_crossentropy",
    metrics=["accuracy"]
)

# ==========================
# Train Model
# ==========================

history = model.fit(
    X_train,
    y_train,
    epochs=50,
    validation_split=0.2,
    verbose=1
)

# ==========================
# Evaluate Model
# ==========================

loss, accuracy = model.evaluate(X_test, y_test)

print("\n=========================")
print("Test Accuracy:", accuracy)
print("=========================")

# ==========================
# Save Keras Model
# ==========================

model.save("model/thermal_model.keras")

print("Keras model saved successfully!")