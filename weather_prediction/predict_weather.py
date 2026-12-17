
import joblib
import numpy as np
import pandas as pd
from pathlib import Path
from scipy import sparse  

# Locate project files
BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = BASE_DIR / "models" / "final_weather_prediction_model.joblib"
DATA_PATH = BASE_DIR / "dataset" / "nasa_power_india_combined_daily.csv"

# Load trained models and weather dataset
weather_bundle = joblib.load(MODEL_PATH)
weather_data = pd.read_csv(DATA_PATH)


def predict_weather(state, date):
    """
    Predict seven weather variables using state and date.

    Note: Predictions represent climatological estimates,
    not day-specific weather forecasts.
    """

    prediction_date = pd.Timestamp(date)

    # Validate state and retrieve coordinates
    location = (
        weather_data[weather_data["state"] == state][["lat", "lon"]]
        .drop_duplicates()
    )

    if location.empty:
        raise ValueError(f"State not found: {state}")

    if len(location) > 1:
        raise ValueError(f"Multiple coordinate pairs found for: {state}")

    # Prepare input features
    sample = pd.DataFrame({
        "state": [state],
        "lat": [location.iloc[0]["lat"]],
        "lon": [location.iloc[0]["lon"]],
        "month": [prediction_date.month],
        "day_sin": [
            np.sin(2 * np.pi * prediction_date.day_of_year / 365.25)
        ],
        "day_cos": [
            np.cos(2 * np.pi * prediction_date.day_of_year / 365.25)
        ]
    })

   # Apply preprocessing
    processed = weather_bundle["preprocessor"].transform(
        sample[weather_bundle["feature_columns"]]
    )

    # HistGradientBoosting requires dense input
    if sparse.issparse(processed):
        processed = processed.toarray()
        
    # Predict six variables using Gradient Boosting
    gb_prediction = weather_bundle["gb_model"].predict(processed)[0]

    # Predict humidity using Random Forest
    rf_prediction = weather_bundle["rf_model"].predict(processed)[0]

    # Combine predictions
    result = pd.DataFrame(
        [gb_prediction],
        columns=weather_bundle["gb_target_columns"]
    )

    result["rh2m"] = rf_prediction

    return result[weather_bundle["target_columns"]]
