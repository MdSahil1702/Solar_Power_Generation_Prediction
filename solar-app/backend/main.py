
import sys
from pathlib import Path



from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import pandas as pd

# Project paths
PROJECT_DIR = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(PROJECT_DIR))

WEATHER_DATASET = (
    PROJECT_DIR
    / "weather_prediction"
    / "dataset"
    / "nasa_power_india_combined_daily.csv"
)

# Import existing ML prediction functions
from final_stage.integration.solar_pipeline import predict_solar_power
from weather_prediction.predict_weather import predict_weather

app = FastAPI(
    title="solarPower.ai API",
    description="Backend API for solar power generation prediction.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)




class PredictionRequest(BaseModel):
    state: str
    date: str
    panel_tilt: float = Field(ge=0, le=90)
    panel_azimuth: float = Field(ge=0, le=360)
    wind_gust: float = Field(ge=0)


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "model_state": "ready",
        "model": "Solar power prediction pipeline",
        "storage": "In-memory",
    }


@app.get("/api/states")
def get_states():
    if not WEATHER_DATASET.exists():
        raise HTTPException(
            status_code=500,
            detail="Weather dataset not found.",
        )

    dataset = pd.read_csv(WEATHER_DATASET)
    states = sorted(dataset["state"].dropna().unique().tolist())
    return states


@app.post("/api/predict")
def make_prediction(request: PredictionRequest):
    try:
        # Validate the date
        pd.to_datetime(request.date)

        # Run the integrated solar power prediction pipeline
        prediction = predict_solar_power(
            state=request.state,
            date=request.date,
            panel_tilt=request.panel_tilt,
            panel_azimuth=request.panel_azimuth,
            wind_gust=request.wind_gust,
        )


        # Get the seven predicted weather variables
        weather = predict_weather(request.state, request.date)

        # Convert Pandas output into a normal dictionary
        if isinstance(weather, pd.DataFrame):
            weather = weather.iloc[0].to_dict()
        elif isinstance(weather, pd.Series):
            weather = weather.to_dict()

        # Ensure every weather value is a single number
        weather_values = {}

        for key, value in weather.items():
            if isinstance(value, pd.Series):
                value = value.iloc[0]
            elif isinstance(value, pd.DataFrame):
                value = value.iloc[0, 0]

            if hasattr(value, "item"):
                value = value.item()

            weather_values[key] = float(value)

        geometry = prediction["solar_geometry"]


        result = {
            "predicted_power_kw": float(
                prediction["predicted_power_kw"]
            ),
            "solar_noon": str(prediction["solar_noon"]),
            "weather": weather_values,
            "geometry": {
                "zenith": float(geometry["zenith"]),
                "azimuth": float(geometry["azimuth"]),
                "incidence": float(
                    geometry["angle_of_incidence"]
                ),
            },
        }

        input_data = request.model_dump()

        

        return {
            "input": input_data,
            "result": result,
        }

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )



