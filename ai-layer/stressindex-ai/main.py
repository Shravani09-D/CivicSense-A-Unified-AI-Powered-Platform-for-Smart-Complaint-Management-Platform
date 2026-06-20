from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
import joblib
import os

app = FastAPI(title="Stress Prediction API")

MODEL_FILE = "stress_model.pkl"
ENCODER_FILE = "label_encoder.pkl"

if not os.path.exists(MODEL_FILE) or not os.path.exists(ENCODER_FILE):
    raise FileNotFoundError(
        "Model files not found. Please run 'python train_model.py' first."
    )

model = joblib.load(MODEL_FILE)

encoder = joblib.load(ENCODER_FILE)


class AreaData(BaseModel):
    area: str
    total_complaints: int = Field(alias="totalComplaints")
    avg_severity: float = Field(alias="avgSeverity")
    high_severity_count: int = Field(alias="highSeverityCount")
    pending_count: int = Field(alias="pendingCount")
    resolved_count: int = Field(alias="resolvedCount")
    recent_count: int = Field(alias="recentCount")

    class Config:
        allow_population_by_field_name = True


@app.get("/")
def home():
    return {"message": "Stress Prediction API is running"}


@app.post("/predict-stress")
def predict_stress(data: AreaData):
    try:
        print("Received data:", data)

        features = [[
            data.total_complaints,
            data.avg_severity,
            data.high_severity_count,
            data.pending_count,
            data.resolved_count,
            data.recent_count
        ]]

        print("Features:", features)

        prediction = model.predict(features)
        print("Prediction:", prediction)

        predicted_label = encoder.inverse_transform(prediction)[0]

        stress_score = round(
            (data.avg_severity * 25) +
            (data.high_severity_count * 2) +
            (data.pending_count * 1.5) +
            (data.recent_count * 1.2),
            2
        )

        print("Stress score:", stress_score)
        print("Predicted label:", predicted_label)

        return {
            "area": data.area,
            "stress_score": stress_score,
            "predicted_stress_level": predicted_label
        }

    except Exception as e:
        print("ERROR:", str(e))
        raise HTTPException(status_code=500, detail=str(e))