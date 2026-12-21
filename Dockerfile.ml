
FROM python:3.11-slim

WORKDIR /app

# Install Python dependencies
COPY solar-app/server/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Copy the ML pipeline and its required data
COPY final_stage/ ./final_stage/
COPY weather_prediction/ ./weather_prediction/

# Copy the FastAPI application
COPY solar-app/server/main.py ./main.py

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
