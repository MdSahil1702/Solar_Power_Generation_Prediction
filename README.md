# ☀️ solarPower.ai — Solar Power Generation Prediction

### An End-to-End Machine Learning Application for Solar Power Estimation

**solarPower.ai** is an end-to-end machine learning application that estimates solar power generation using predicted weather conditions, solar geometry, and solar panel configuration.

The system integrates two machine learning pipelines — weather prediction and solar power generation prediction — into a unified web application. Users can select an Indian state or Union Territory, specify a prediction date, configure solar panel orientation, and obtain an estimated power output along with supporting weather and solar geometry information.

The application is built using **React, Express.js, FastAPI, and Scikit-learn**, and is fully containerized using **Docker and Docker Compose**.

---

## 📌 Table of Contents

- [Project Overview](#-project-overview)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Machine Learning Pipeline](#-machine-learning-pipeline)
  - [Weather Prediction](#1-weather-prediction)
  - [Solar Power Generation Prediction](#2-solar-power-generation-prediction)
  - [Integrated Prediction Workflow](#3-integrated-prediction-workflow)
- [Model Performance](#-model-performance)
- [Technology Stack](#-technology-stack)
- [Repository Structure](#-repository-structure)
- [Getting Started](#-getting-started)
  - [Run with Docker](#option-1-run-with-docker-recommended)
  - [Run Locally](#option-2-run-locally-for-development)
- [API Documentation](#-api-documentation)
- [Example Prediction](#-example-prediction)
- [Important Notes and Limitations](#-important-notes-and-limitations)
- [Future Improvements](#-future-improvements)
- [Author](#-author)

---

## 🎯 Project Overview

Solar power generation depends on several environmental and installation-related factors, including temperature, solar radiation, humidity, cloud cover, wind conditions, geographical location, and panel orientation.

This project combines historical weather data, machine learning algorithms, and solar position calculations to estimate solar power generation.

The application consists of three main components:

1. **Weather Prediction:** Predicts seven weather parameters using historical weather observations and machine learning.
2. **Solar Power Prediction:** Uses predicted weather parameters and calculated solar geometry to estimate power generation using an Extra Trees Regressor.
3. **Web Application:** Provides an interactive interface for submitting prediction inputs and visualizing the results.

The project focuses on building a complete ML-powered application, covering data preprocessing, model development, model evaluation, pipeline integration, backend development, frontend development, and containerized deployment.

---

## ✨ Key Features

- Prediction for 36 Indian States and Union Territories.
- Date-based weather parameter prediction.
- Solar panel tilt and azimuth configuration.
- User-provided wind gust input.
- Solar position and angle of incidence calculations using `pvlib`.
- Machine learning-based solar power estimation.
- Display of predicted weather parameters.
- Display of solar geometry information.
- Interactive React-based user interface.
- Separate Express and FastAPI backend services.
- REST API integration between application components.
- Dockerized frontend, backend, and ML services.
- Docker Compose orchestration.
- Automated ML service health checks.

---

## 🏗️ System Architecture

The application follows a modular, multi-service architecture.

### High-Level Architecture

```text
                    USER
                     |
                     v
          +----------------------+
          |   React Frontend     |
          |      (Vite)          |
          +----------------------+
                     |
                     v
          +----------------------+
          |    Nginx Server      |
          |  Frontend + Proxy    |
          +----------------------+
                     |
                /api requests
                     |
                     v
          +----------------------+
          |    Express.js        |
          |   Backend API        |
          +----------------------+
                     |
                     v
          +----------------------+
          |     FastAPI          |
          |    ML Service        |
          +----------------------+
                     |
          +----------+-----------+
          |                      |
          v                      v
 +------------------+  +----------------------+
 | Weather Prediction|  | Solar Geometry       |
 | Machine Learning  |  | Calculations (pvlib) |
 +------------------+  +----------------------+
          |                      |
          +----------+-----------+
                     |
                     v
          +----------------------+
          | Solar Power          |
          | Prediction Model     |
          +----------------------+
                     |
                     v
          +----------------------+
          | Prediction Results   |
          +----------------------+
                     |
                     v
               React UI
```

### Docker Architecture

The application is containerized into three independent services:

| Service | Technology | Container Port | Purpose |
|---|---|---:|---|
| Frontend | React + Nginx | 80 | User interface and API reverse proxy |
| Backend API | Node.js + Express | 5000 | Application API and ML service communication |
| ML Service | Python + FastAPI | 8000 | Weather and solar power predictions |

Docker Compose creates a shared network for communication between containers.

The ML service also has a health check, ensuring that the Express API waits until the ML service is ready before starting.

---

## 🤖 Machine Learning Pipeline

### 1. Weather Prediction

#### Dataset

The weather prediction model uses historical daily weather observations obtained from **NASA POWER**.

**Dataset:** `nasa_power_india_combined_daily.csv`

| Dataset Information | Details |
|---|---|
| Data Source | NASA POWER |
| Time Period | 2016–2025 |
| Total Records | 131,508 |
| Geographical Coverage | 36 Indian States and Union Territories |
| Data Frequency | Daily |

#### Weather Parameters

The model predicts seven weather parameters:

| Parameter | Description |
|---|---|
| `tmax` | Maximum temperature |
| `tmin` | Minimum temperature |
| `wind_speed` | Wind speed |
| `solar_radiation` | Solar radiation |
| `rh2m` | Relative humidity at 2 metres |
| `cloud_cover` | Cloud cover |
| `atmospheric_pressure` | Atmospheric pressure |

#### Model Development

The weather prediction workflow includes:

- Dataset inspection and exploratory data analysis.
- Missing-value and data preprocessing.
- Date-based feature extraction.
- State encoding and numerical feature preprocessing.
- Chronological training and testing split.
- Comparison of multiple machine learning algorithms.
- Model evaluation using R², MAE, and RMSE.
- Selection and serialization of the final models.

**Training Period:** 2016–2023  
**Testing Period:** 2024–2025

#### Final Model Selection

- Gradient Boosting is used for six weather parameters.
- Random Forest is used for relative humidity.

The final trained weather prediction model is stored at:

`weather_prediction/models/final_weather_prediction_model.joblib`

Prediction implementation:

`weather_prediction/predict_weather.py`

---

### 2. Solar Power Generation Prediction

#### Dataset

The solar power generation model uses:

`final_stage/dataset/spg.csv`

The dataset contains solar and weather-related features along with the target variable:

`generated_power_kw`

After data cleaning, **4,195 records** were retained.

#### Data Preprocessing

The preprocessing workflow includes:

- Missing and duplicate value inspection.
- Invalid and infinite value handling.
- Removal of selected physically inconsistent observations.
- Feature preparation.
- Feature importance analysis.
- Feature selection for model training.

#### Selected Features

The final solar power prediction model uses the following 10 features:

| No. | Feature |
|---:|---|
| 1 | `angle_of_incidence` |
| 2 | `zenith` |
| 3 | `azimuth` |
| 4 | `total_cloud_cover_sfc` |
| 5 | `shortwave_radiation_backwards_sfc` |
| 6 | `mean_sea_level_pressure_MSL` |
| 7 | `relative_humidity_2_m_above_gnd` |
| 8 | `low_cloud_cover_low_cld_lay` |
| 9 | `temperature_2_m_above_gnd` |
| 10 | `wind_gust_10_m_above_gnd` |

#### Machine Learning Algorithm

The final model uses:

**Extra Trees Regressor**

| Hyperparameter | Value |
|---|---:|
| Number of Estimators | 300 |
| Random State | 42 |
| Selected Features | 10 |

The trained model is stored at:

`final_stage/notebook/models/solar_generation_top10_model.joblib`

---

### 3. Integrated Prediction Workflow

The integrated prediction pipeline is implemented in:

`final_stage/integration/solar_pipeline.py`

It combines weather prediction, solar geometry calculations, and solar power generation prediction.

#### Prediction Steps

1. The user selects an Indian state or Union Territory and prediction date.
2. The weather prediction model estimates the required weather parameters.
3. Representative latitude and longitude coordinates are retrieved for the selected state.
4. Solar position and panel geometry are calculated using `pvlib`.
5. The required 10 features are prepared for the solar generation model.
6. The trained Extra Trees Regressor generates the solar power prediction.
7. The prediction and supporting weather and geometry information are returned to the application.

#### Solar Geometry Calculations

The `pvlib` library is used to calculate:

- Solar noon.
- Solar zenith angle.
- Solar azimuth angle.
- Angle of incidence.

#### User Input Parameters

| Input | Description |
|---|---|
| State | Selected Indian state or Union Territory |
| Date | Date for prediction |
| Panel Tilt | Inclination of the solar panel |
| Panel Azimuth | Direction of the solar panel |
| Wind Gust | User-provided wind gust value |

---

## 📊 Model Performance

### Weather Prediction Model Performance

The final weather prediction models achieved the following evaluation results:

| Weather Parameter | R² Score | MAE | RMSE |
|---|---:|---:|---:|
| Maximum Temperature | 0.9390 | 1.6317 | 2.1938 |
| Minimum Temperature | 0.9574 | 1.4052 | 2.0009 |
| Wind Speed | 0.5961 | 0.6892 | 0.9938 |
| Solar Radiation | 0.4338 | 0.8277 | 1.1041 |
| Relative Humidity | 0.7441 | 7.5722 | 10.4197 |
| Cloud Cover | 0.5529 | 18.1074 | 22.8130 |
| Atmospheric Pressure | 0.9996 | 0.1625 | 0.2090 |

### Solar Power Generation Model Performance

The final Extra Trees Regressor achieved the following results on the test dataset:

| Evaluation Metric | Result |
|---|---:|
| R² Score | **0.7877** |
| MAE | **266.7245 kW** |
| RMSE | **434.6221 kW** |

These metrics represent the reported evaluation results on the project's test dataset. They should not be interpreted as a guarantee of prediction accuracy for every future location or date.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Programming Languages | Python, JavaScript |
| Frontend | React.js, Vite |
| Backend API | Node.js, Express.js |
| ML Backend | FastAPI, Uvicorn |
| Machine Learning | Scikit-learn |
| Data Processing | Pandas, NumPy |
| Solar Calculations | pvlib |
| Model Serialization | Joblib |
| Web Server / Reverse Proxy | Nginx |
| Containerization | Docker |
| Container Orchestration | Docker Compose |
| Version Control | Git, GitHub |

---

## 📂 Repository Structure

```text
Solar_Power_Generation_Prediction/
│
├── .github/
│
├── .dockerignore
│
├── Dockerfile.ml
├── Dockerfile.api
├── Dockerfile.client
├── docker-compose.yml
├── nginx.conf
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
├── weather_prediction/
│   ├── dataset/
│   │   └── nasa_power_india_combined_daily.csv
│   │
│   ├── models/
│   │   ├── baseline_weather_model.joblib
│   │   └── final_weather_prediction_model.joblib
│   │
│   ├── notebooks/
│   ├── results/
│   └── predict_weather.py
│
├── solar-app/
│   │
│   ├── client/
│   │   ├── public/
│   │   ├── src/
│   │   ├── index.html
│   │   ├── package.json
│   │   ├── package-lock.json
│   │   └── vite.config.js
│   │
│   └── server/
│       ├── index.js
│       ├── predictor.js
│       ├── main.py
│       ├── requirements.txt
│       ├── package.json
│       ├── package-lock.json
│       └── .env.example
│
└── README.md
```

---

## 🚀 Getting Started

There are two ways to run the application:

1. Using Docker Compose (recommended).
2. Running the frontend and backend services locally for development.

### Prerequisites

#### For Docker Deployment

- Git
- Docker Desktop or Docker Engine
- Docker Compose

#### For Local Development

- Python 3.11
- Node.js 22 or compatible Node.js version
- npm
- Git

---

### Option 1: Run with Docker (Recommended)

Docker Compose is the recommended way to run the complete application because it automatically builds and starts the frontend, backend, and ML services.

#### Step 1: Clone the Repository

```bash
git clone https://github.com/MdSahil1702/Solar_Power_Generation_Prediction.git

cd Solar_Power_Generation_Prediction
```

#### Step 2: Build and Start All Services

Run:

```bash
docker compose up --build -d
```

This command:

- Builds the FastAPI ML service image.
- Builds the Express backend image.
- Builds the React frontend image.
- Creates the Docker network.
- Starts all three containers.
- Configures communication between services.
- Applies the ML service health check.

#### Step 3: Verify Running Containers

```bash
docker compose ps
```

The application consists of three services:

| Container | Service |
|---|---|
| `ml-api` | FastAPI ML service |
| `solar-api` | Express backend |
| `solar-client` | React frontend with Nginx |

The ML service should eventually report a healthy status.

#### Step 4: Open the Application

Once the services are running, open:

**http://localhost:3000**

#### Step 5: Verify the API

Health endpoint:

```bash
curl http://localhost:3000/api/health
```

Expected response:

```json
{
  "status": "ok",
  "model_state": "ready",
  "model": "Solar power prediction pipeline",
  "storage": "In-memory"
}
```

#### Useful Docker Commands

| Operation | Command |
|---|---|
| Start all services | `docker compose up -d` |
| Build and start | `docker compose up --build -d` |
| Stop all services | `docker compose down` |
| View running containers | `docker compose ps` |
| View all logs | `docker compose logs` |
| View ML service logs | `docker compose logs ml-api` |
| View backend logs | `docker compose logs solar-api` |
| View frontend logs | `docker compose logs frontend` |
| Restart services | `docker compose restart` |

---

### Option 2: Run Locally for Development

For local development, run the three application components in separate terminals.

#### Step 1: Clone the Repository

```bash
git clone https://github.com/MdSahil1702/Solar_Power_Generation_Prediction.git

cd Solar_Power_Generation_Prediction
```

#### Step 2: Start the FastAPI ML Service

Open a terminal:

```bash
cd solar-app/server
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```cmd
venv\Scripts\activate
```

On Linux or macOS:

```bash
source venv/bin/activate
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

Start FastAPI:

```bash
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

The ML service will be available at:

`http://localhost:8000`

FastAPI interactive documentation:

`http://localhost:8000/docs`

#### Step 3: Start the Express Backend

Open a second terminal from the repository root:

```bash
cd solar-app/server
```

Install Node.js dependencies:

```bash
npm install
```

Configure the ML service URL.

For Windows CMD:

```cmd
set ML_API_URL=http://127.0.0.1:8000
```

Start the Express server:

```bash
npm start
```

The Express backend will be available at:

`http://localhost:5000`

#### Step 4: Start the React Frontend

Open a third terminal from the repository root:

```bash
cd solar-app/client
```

Install frontend dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

Open the application:

**http://localhost:5173**

The Vite development proxy forwards `/api` requests to the Express backend on port 5000.

---

## 🔌 API Documentation

The application exposes the following main Express API endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Checks application and ML service health |
| GET | `/api/states` | Returns the supported Indian states and Union Territories |
| POST | `/api/predict` | Generates a solar power prediction |

### Health Check

```http
GET /api/health
```

### Get Supported States

```http
GET /api/states
```

### Generate Solar Power Prediction

```http
POST /api/predict
Content-Type: application/json
```

Example request:

```json
{
  "state": "Maharashtra",
  "date": "2026-12-25",
  "panel_tilt": 25,
  "panel_azimuth": 180,
  "wind_gust": 5
}
```

The response contains:

- Submitted input parameters.
- Predicted solar power in kW.
- Predicted weather parameters.
- Calculated solar geometry information.

---

## 🧪 Example Prediction

The following is an example of a successful prediction through the Dockerized application.

**Input Parameters**

| Parameter | Value |
|---|---|
| State | Maharashtra |
| Date | 2026-12-25 |
| Panel Tilt | 25° |
| Panel Azimuth | 180° |
| Wind Gust | 5 |

**Prediction Result**

| Output | Value |
|---|---:|
| Predicted Power | **1504.48 kW** |
| Solar Noon | 12:27 PM |
| Solar Zenith | 43.13° |
| Solar Azimuth | 180° |
| Angle of Incidence | 18.13° |

**Predicted Weather**

| Weather Parameter | Value |
|---|---:|
| Maximum Temperature | 28.52 |
| Minimum Temperature | 12.85 |
| Wind Speed | 2.78 |
| Solar Radiation | 4.29 |
| Relative Humidity | 51.77 |
| Cloud Cover | 21.51 |
| Atmospheric Pressure | 95.07 |

*Note: This is an illustrative recorded application test result, not a guaranteed output for every execution.*

---

## ⚠️ Important Notes and Limitations

- Weather predictions are based on historical seasonal patterns and are not live weather forecasts.
- The weather dataset uses representative coordinates for each state or Union Territory rather than city-level geographical coverage.
- The weather prediction models may not anticipate unexpected weather events.
- Solar power predictions depend on the quality, coverage, and representativeness of the training dataset.
- The solar generation model predicts `generated_power_kw`, representing power in kilowatts (kW), not daily energy in kilowatt-hours (kWh).
- The solar generation dataset does not contain a usable timestamp column. Therefore, the model should not be interpreted as a validated chronological future-generation forecasting model.
- User-provided wind gust values are used as an input to the solar generation model.
- Prediction accuracy may vary depending on geographical location, weather conditions, panel configuration, and training data coverage.
- The weather prediction results and solar power predictions should be treated as estimates rather than guaranteed real-world generation values.

---

## 🔮 Future Improvements

Potential improvements include:

- Integration of real-time weather forecast APIs.
- More granular city-level and location-level weather predictions.
- Collection of timestamped solar generation data.
- Development of time-series solar power forecasting models.
- Daily and monthly solar energy generation estimation.
- Improved solar panel configuration and performance modelling.
- Additional model optimization and validation.
- Cloud deployment and production monitoring.
- Expansion of geographical coverage and training datasets.

---

## 👨‍💻 Author

**Sahil**

**Project:** solarPower.ai — Solar Power Generation Prediction System

**Domain:** Machine Learning | Renewable Energy | Solar Energy

**Project Type:** End-to-End Machine Learning and Full-Stack Web Application

**GitHub Repository:**  
https://github.com/MdSahil1702/Solar_Power_Generation_Prediction

---

## ⭐ Acknowledgements

- [NASA POWER](https://power.larc.nasa.gov/) — Historical weather data.
- [Scikit-learn](https://scikit-learn.org/) — Machine learning algorithms.
- [pvlib Python](https://pvlib-python.readthedocs.io/) — Solar position and photovoltaic modelling.
- [FastAPI](https://fastapi.tiangolo.com/) — ML service development.
- [React](https://react.dev/) — Frontend development.
- [Docker](https://www.docker.com/) — Application containerization.

---
