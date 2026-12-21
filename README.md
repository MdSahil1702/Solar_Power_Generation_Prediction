# solarPower.ai ☀️

### Solar Power Generation Prediction System

solarPower.ai is a machine learning-based web application that predicts solar power generation using historical weather data, solar geometry, and solar panel configuration.

The project combines weather prediction models, solar position calculations, and a solar power generation model into an integrated prediction pipeline. Users can select a location, date, panel orientation, and wind gust value through an interactive web interface to obtain an estimated solar power generation value.

---

## Project Overview

The project is divided into three major components:

1. **Weather Prediction:** Predicts weather parameters using historical weather data and machine learning.
2. **Solar Power Prediction:** Calculates solar geometry and predicts power generation using a trained regression model.
3. **Web Application:** Provides an interactive interface for users to enter inputs and view prediction results.

### Prediction Workflow

```text
                 User Inputs
                      |
                      v
          State, Date, Panel Tilt,
          Panel Azimuth, Wind Gust
                      |
                      v
             Weather Prediction
                      |
                      v
          Predicted Weather Parameters
                      |
                      v
             Solar Geometry
             Calculation (pvlib)
                      |
                      v
             Feature Preparation
                      |
                      v
          Solar Generation ML Model
                      |
                      v
              Predicted Power
                      |
                      v
              Web Application
                Result Display
```

---

## Repository Structure

```text
solarPower.ai/
│
├── weather_prediction/
│   ├── dataset/
│   │   └── nasa_power_india_combined_daily.csv
│   │
│   ├── models/
│   │   ├── baseline_weather_model.joblib
│   │   └── final_weather_prediction_model.joblib
│   │
│   ├── notebooks/
│   │
│   ├── results/
│   │
│   └── predict_weather.py
│
├── final_stage/
│   ├── dataset/
│   │   └── spg.csv
│   │
│   ├── integration/
│   │   └── solar_pipeline.py
│   │
│   ├── notebook/
│   │   ├── solar_generation_model.ipynb
│   │   └── models/
│   │       └── solar_generation_top10_model.joblib
│   │
│   └── result/
│
├── client/
│   └── React + Vite frontend
│
├── server/
│   ├── index.js
│   ├── predictor.js
│   ├── main.py
│   ├── requirements.txt
│   └── .env.example
│
└── README.md
```

*Note: The frontend and server directories contain the web application. Their internal files may vary depending on the final implementation.*

---

## 1. Weather Prediction

### Dataset

The weather prediction model uses historical daily weather data obtained from NASA POWER.

**Dataset:** `nasa_power_india_combined_daily.csv`

- Time period: 2016–2025
- Total records: 131,508
- States and Union Territories: 36
- Daily weather observations

### Weather Parameters

The dataset contains the following parameters:

| Parameter | Description |
|---|---|
| `tmax` | Maximum temperature |
| `tmin` | Minimum temperature |
| `wind_speed` | Wind speed |
| `solar_radiation` | Solar radiation |
| `rh2m` | Relative humidity |
| `cloud_cover` | Cloud cover |
| `atmospheric_pressure` | Atmospheric pressure |

### Model Development

The weather prediction process includes:

- Dataset inspection and preprocessing.
- Date-based feature extraction.
- State encoding and numerical feature preprocessing.
- Chronological training and testing split.
- Comparison of multiple machine learning algorithms.
- Selection of the best-performing model for each weather parameter.
- Saving the final trained models for integration.

The training period is 2016–2023, while 2024–2025 is used for testing.

### Final Model Selection

- Gradient Boosting is used for six weather parameters.
- Random Forest is used for relative humidity.

### Weather Model Performance

| Weather Parameter | R² Score | MAE | RMSE |
|---|---:|---:|---:|
| Maximum Temperature | 0.9390 | 1.6317 | 2.1938 |
| Minimum Temperature | 0.9574 | 1.4052 | 2.0009 |
| Wind Speed | 0.5961 | 0.6892 | 0.9938 |
| Solar Radiation | 0.4338 | 0.8277 | 1.1041 |
| Relative Humidity | 0.7441 | 7.5722 | 10.4197 |
| Cloud Cover | 0.5529 | 18.1074 | 22.8130 |
| Atmospheric Pressure | 0.9996 | 0.1625 | 0.2090 |

The final trained model is saved at:

`weather_prediction/models/final_weather_prediction_model.joblib`

The reusable prediction function is implemented in:

`weather_prediction/predict_weather.py`

---

## 2. Solar Power Generation Prediction

### Dataset

The solar power generation model uses the dataset:

`final_stage/dataset/spg.csv`

The dataset contains solar and weather-related features along with the target variable `generated_power_kw`.

After data cleaning, 4,195 records were retained.

### Data Preprocessing

The preprocessing stage includes:

- Checking missing and duplicate values.
- Checking invalid and infinite values.
- Removing selected physically inconsistent observations.
- Preparing features for model training.
- Performing feature importance analysis.

### Feature Selection

The final model uses the following 10 features:

1. `angle_of_incidence`
2. `zenith`
3. `azimuth`
4. `total_cloud_cover_sfc`
5. `shortwave_radiation_backwards_sfc`
6. `mean_sea_level_pressure_MSL`
7. `relative_humidity_2_m_above_gnd`
8. `low_cloud_cover_low_cld_lay`
9. `temperature_2_m_above_gnd`
10. `wind_gust_10_m_above_gnd`

### Machine Learning Model

The final solar power generation model uses:

**Extra Trees Regressor**

- Number of estimators: 300
- Random state: 42
- Selected features: 10

### Model Performance

The final model achieved the following results on the test dataset:

| Evaluation Metric | Value |
|---|---:|
| R² Score | 0.7877 |
| MAE | 266.7245 kW |
| RMSE | 434.6221 kW |

The trained model is saved at:

`final_stage/notebook/models/solar_generation_top10_model.joblib`

---

## 3. Integrated Solar Prediction Pipeline

The integrated prediction pipeline is implemented in:

`final_stage/integration/solar_pipeline.py`

It combines the weather prediction model, solar geometry calculations, and solar generation model.

### Pipeline Steps

1. Receives the selected state and date.
2. Predicts weather parameters using the weather prediction model.
3. Retrieves the representative latitude and longitude of the selected state.
4. Calculates solar noon, solar zenith, solar azimuth, and angle of incidence using `pvlib`.
5. Prepares the required 10 features for the solar generation model.
6. Loads the trained Extra Trees model.
7. Predicts solar power generation.
8. Returns the prediction and supporting information.

### Solar Geometry

The `pvlib` library is used to calculate solar position and panel angle of incidence.

The following parameters are calculated:

- Solar noon
- Solar zenith angle
- Solar azimuth angle
- Angle of incidence

### Input Parameters

| Input | Description |
|---|---|
| State | Selected Indian state or Union Territory |
| Date | Date for prediction |
| Panel Tilt | Inclination of the solar panel |
| Panel Azimuth | Direction of the solar panel |
| Wind Gust | Wind gust value supplied by the user |

---

## 4. Web Application

The project includes an interactive web application built with React and Vite.

### Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Frontend Build Tool | Vite |
| Frontend API Server | Express.js |
| ML Backend | FastAPI |
| Machine Learning | Scikit-learn |
| Solar Geometry | pvlib |
| Data Processing | Pandas, NumPy |
| Model Storage | Joblib |
| Optional History Storage | MongoDB |

### Application Architecture

The web application follows this architecture:

```text
              React + Vite
             (Frontend)
                  |
                  v
             Express.js
              (Server)
                  |
                  v
              FastAPI
             (ML Service)
                  |
          -------------------
          |                 |
          v                 v
     Weather Model     Solar Model
          |                 |
          -------------------
                  |
                  v
          Prediction Results
                  |
                  v
             React UI
```

### Main Application Features

- Select a state or Union Territory.
- Select a prediction date.
- Configure solar panel tilt.
- Configure solar panel azimuth.
- Enter wind gust information.
- Generate solar power predictions.
- View predicted weather parameters.
- View calculated solar geometry.
- View prediction results through the interface.
- Copy or clear prediction results.
- View prediction history when the history service is enabled.

---

## 5. Installation and Setup

### Prerequisites

Install the following before running the project:

- Python 3.10 or later
- Node.js 18 or later
- npm
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/MdSahil1702/Solar_Power_Generation_Prediction/tree/main
cd solarPower.ai
```

### Step 2: Set Up the Machine Learning Service

Open a terminal:

```bash
cd server
```

Install Python dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI ML service:

```bash
uvicorn main:app --port 8000 --reload
```

The ML service will be available at:

`http://localhost:8000`

### Step 3: Set Up the Express Server

Open a second terminal:

```bash
cd server
```

Create the environment file:

```bash
cp .env.example .env
```

Install Node.js dependencies and start the server:

```bash
npm install
npm start
```

The Express server will be available at:

`http://localhost:5000`

### Step 4: Set Up the Frontend

Open a third terminal:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the application in your browser:

**http://localhost:5173**

---

## 6. API Services

The application uses separate services for the frontend, Express server, and machine learning pipeline.

| Service | Local URL | Purpose |
|---|---|---|
| React + Vite | `http://localhost:5173` | User interface |
| Express.js | `http://localhost:5000` | Application API and history |
| FastAPI | `http://localhost:8000` | Machine learning predictions |

The Express server communicates with the FastAPI service to obtain prediction results and returns the data to the frontend.

---

## 7. Important Notes and Limitations

- Weather predictions are based on historical seasonal patterns and state-level representative coordinates. They are not live weather forecasts and cannot anticipate unexpected weather events.
- The weather dataset uses representative coordinates for each state or Union Territory rather than providing city-level coverage.
- Solar power predictions depend on the quality and coverage of the training data.
- The solar generation model predicts `generated_power_kw`, which represents power in kilowatts (kW), not daily energy in kilowatt-hours (kWh).
- The current solar generation dataset does not contain a usable timestamp column, so the model should not be interpreted as a validated chronological future-generation forecasting model.
- User-provided wind gust values are used as an input to the solar generation model.
- Prediction accuracy may vary depending on location, weather conditions, panel configuration, and the representativeness of the training data.

---

## 8. Future Improvements

Potential improvements include:

- Integration of real-time weather forecast data.
- More detailed location-level weather predictions.
- Collection of timestamped solar generation data.
- Daily energy generation estimation using time-series power predictions.
- Improved solar panel configuration and performance modelling.
- Deployment of the application to a cloud platform.
- Further improvements in model accuracy using additional representative data.

---

## 9. Author and Project

**Project Name:** solarPower.ai

**Project Type:** Machine Learning and Web Application

**Domain:** Renewable Energy / Solar Energy Prediction

**Purpose:** To develop an integrated machine learning-based system for estimating solar power generation using weather information and solar panel configuration.

---
