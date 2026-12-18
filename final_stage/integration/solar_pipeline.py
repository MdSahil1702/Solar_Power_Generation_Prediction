
import sys
import joblib
import pandas as pd
from pathlib import Path
import pvlib

# ==========================================
# 1. Locate project directories
# ==========================================

BASE_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BASE_DIR.parent.parent
WEATHER_DIR = PROJECT_DIR / "weather_prediction"

# Make weather_prediction importable
if str(PROJECT_DIR) not in sys.path:
    sys.path.insert(0, str(PROJECT_DIR))


# ==========================================
# 2. Load trained models
# ==========================================

# Solar generation model
generation_bundle = joblib.load(
    PROJECT_DIR / "final_stage" / "notebook" / "models"
    / "solar_generation_top10_model.joblib"
)

# Weather prediction model
weather_bundle = joblib.load(
    WEATHER_DIR / "models" /
    "final_weather_prediction_model.joblib"
)


# ==========================================
# 3. Import weather prediction function
# ==========================================

from weather_prediction.predict_weather import predict_weather


# This function accepts the location, date, panel tilt and panel orientation, then automatically calculates all three solar geometry features at solar noon.

def calculate_solar_geometry(
    latitude,
    longitude,
    date,
    panel_tilt,
    panel_azimuth,
    timezone="Asia/Kolkata"
):
    date_index = pd.DatetimeIndex([
        pd.Timestamp(date, tz=timezone)
    ])

    solar_events = pvlib.solarposition.sun_rise_set_transit_spa(
        date_index,
        latitude,
        longitude
    )

    solar_noon = solar_events["transit"].iloc[0]

    solar_position = pvlib.solarposition.get_solarposition(
        time=solar_noon,
        latitude=latitude,
        longitude=longitude
    )

    zenith = solar_position["apparent_zenith"].iloc[0]
    azimuth = solar_position["azimuth"].iloc[0]

    angle_of_incidence = pvlib.irradiance.aoi(
        surface_tilt=panel_tilt,
        surface_azimuth=panel_azimuth,
        solar_zenith=zenith,
        solar_azimuth=azimuth
    )

    return {
        "solar_noon": solar_noon,
        "zenith": zenith,
        "azimuth": azimuth,
        "angle_of_incidence": angle_of_incidence
    }
    
# ==========================================
# 4. Prepare generation model features
# ==========================================

def prepare_generation_features(
    weather_prediction,
    solar_geometry,
    wind_gust
):
    temperature = (
        weather_prediction["tmax"].iloc[0]
        + weather_prediction["tmin"].iloc[0]
    ) / 2

    generation_input = pd.DataFrame([{
        "angle_of_incidence":
            solar_geometry["angle_of_incidence"],
        "zenith": solar_geometry["zenith"],
        "azimuth": solar_geometry["azimuth"],
        "total_cloud_cover_sfc":
            weather_prediction["cloud_cover"].iloc[0],
        "shortwave_radiation_backwards_sfc":
            weather_prediction["solar_radiation"].iloc[0],
        "mean_sea_level_pressure_MSL":
            weather_prediction["atmospheric_pressure"].iloc[0],
        "relative_humidity_2_m_above_gnd":
            weather_prediction["rh2m"].iloc[0],
        "low_cloud_cover_low_cld_lay":
            weather_prediction["cloud_cover"].iloc[0],
        "temperature_2_m_above_gnd": temperature,
        "wind_gust_10_m_above_gnd": wind_gust
    }])

    return generation_input[
        generation_bundle["feature_names"]
    ]
print("Solar generation and weather models loaded successfully!")
print("Integration feature preparation function is ready!")


def predict_solar_power(
    state,
    date,
    panel_tilt,
    panel_azimuth,
    wind_gust
):
    
#     These checks ensure:
# - Panel tilt is between 0° and 90°.
# - Panel orientation is between 0° and 360°.
# - Wind gust cannot be negative.

    if not 0 <= panel_tilt <= 90:
        raise ValueError("Panel tilt must be between 0 and 90 degrees.")

    if not 0 <= panel_azimuth <= 360:
        raise ValueError("Panel azimuth must be between 0 and 360 degrees.")

    if wind_gust < 0:
        raise ValueError("Wind gust cannot be negative.")
    
    # 1. Get weather prediction
    weather_result = predict_weather(state, date)

    # 2. Get state coordinates
    location = (
        pd.read_csv(WEATHER_DIR / "dataset" / "nasa_power_india_combined_daily.csv")
        .query("state == @state")[["lat", "lon"]]
        .drop_duplicates()
    )

    if location.empty:
        raise ValueError(f"State not found: {state}")

    if len(location) > 1:
        raise ValueError(f"Multiple coordinate pairs found for: {state}")

    latitude = location.iloc[0]["lat"]
    longitude = location.iloc[0]["lon"]

    # 3. Calculate solar geometry
    geometry = calculate_solar_geometry(
        latitude=latitude,
        longitude=longitude,
        date=date,
        panel_tilt=panel_tilt,
        panel_azimuth=panel_azimuth
    )

    # 4. Prepare generation features
    generation_input = prepare_generation_features(
        weather_prediction=weather_result,
        solar_geometry=geometry,
        wind_gust=wind_gust
    )

    # 5. Predict solar power
    predicted_power = generation_bundle["model"].predict(
        generation_input
    )[0]

    return {
        "state": state,
        "date": date,
        "solar_noon": geometry["solar_noon"],
        "solar_geometry": geometry,
        "predicted_power_kw": predicted_power,
        "generation_input": generation_input
    }