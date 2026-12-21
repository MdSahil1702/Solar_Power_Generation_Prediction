"""solarPower.ai – FastAPI service that exposes the ML pipeline.
"""
import os
import sys
from pathlib import Path

import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


# --------------------------------------------------------------------------
# Locate the project root: the folder that contains BOTH `final_stage/` and
# `weather_prediction/`. Set ML_PROJECT_DIR to override the auto-detection.
# --------------------------------------------------------------------------
def find_project_dir() -> Path:
    env = os.getenv("ML_PROJECT_DIR")
    if env:
        return Path(env).expanduser().resolve()
    here = Path(__file__).resolve().parent
    for folder in [here, *here.parents]:
        if (folder / "final_stage").is_dir() and (folder / "weather_prediction").is_dir():
            return folder
    raise RuntimeError(
        "Could not find the ML folders 'final_stage' and 'weather_prediction' in "
        f"{here} or any parent folder. Set ML_PROJECT_DIR to the folder that contains them."
    )


PROJECT_DIR = find_project_dir()
sys.path.insert(0, str(PROJECT_DIR))

WEATHER_DATASET = (
    PROJECT_DIR / "weather_prediction" / "dataset" / "nasa_power_india_combined_daily.csv"
)

# Existing ML prediction functions (imported after PROJECT_DIR is on sys.path)
from final_stage.integration.solar_pipeline import predict_solar_power  # noqa: E402
from weather_prediction.predict_weather import predict_weather  # noqa: E402

app = FastAPI(
    title="solarPower.ai API",
    description="Backend API for solar power generation prediction.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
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


_states_cache: list[str] | None = None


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
    global _states_cache
    if _states_cache is None:
        if not WEATHER_DATASET.exists():
            raise HTTPException(status_code=500, detail=f"Weather dataset not found: {WEATHER_DATASET}")
        dataset = pd.read_csv(WEATHER_DATASET, usecols=["state"])
        _states_cache = sorted(dataset["state"].dropna().unique().tolist())
    return _states_cache


def _to_float(value) -> float:
    if isinstance(value, pd.DataFrame):
        value = value.iloc[0, 0]
    elif isinstance(value, pd.Series):
        value = value.iloc[0]
    if hasattr(value, "item"):
        value = value.item()
    return float(value)


@app.post("/api/predict")
def make_prediction(request: PredictionRequest):
    try:
        pd.to_datetime(request.date)  # validate the date

        prediction = predict_solar_power(
            state=request.state,
            date=request.date,
            panel_tilt=request.panel_tilt,
            panel_azimuth=request.panel_azimuth,
            wind_gust=request.wind_gust,
        )

        # The seven predicted weather variables
        weather = predict_weather(request.state, request.date)
        if isinstance(weather, pd.DataFrame):
            weather = weather.iloc[0].to_dict()
        elif isinstance(weather, pd.Series):
            weather = weather.to_dict()
        weather_values = {str(k): _to_float(v) for k, v in weather.items()}

        geometry = prediction["solar_geometry"]
        result = {
            "predicted_power_kw": float(prediction["predicted_power_kw"]),
            "solar_noon": str(prediction["solar_noon"]),
            "weather": weather_values,
            "geometry": {
                "zenith": float(geometry["zenith"]),
                "azimuth": float(geometry["azimuth"]),
                "incidence": float(geometry["angle_of_incidence"]),
            },
        }
        return {"input": request.model_dump(), "result": result}

    except Exception as error:
        raise HTTPException(status_code=400, detail=str(error))
