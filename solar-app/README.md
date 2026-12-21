# solarPower.ai

Solar power prediction studio: React (Vite) → Express (history) → FastAPI (ML pipeline).

```
client/  React app            http://localhost:5173
server/  Express API          http://localhost:5000   (index.js, predictor.js)
server/main.py  FastAPI ML    http://localhost:8000   (wraps your ML pipeline)
```

## Run (3 terminals)

```bash
# 1) ML service  (needs final_stage/ and weather_prediction/ in this repo or a parent folder)
cd server
pip install -r requirements.txt
uvicorn main:app --port 8000 --reload

# 2) Express API  (Node 18+)
cd server
cp .env.example .env
npm install && npm start

# 3) Web app
cd client
npm install && npm run dev
```

Open http://localhost:5173. History is kept in memory unless `MONGO_URI` is set in `server/.env`.
If the ML folders live elsewhere, set `ML_PROJECT_DIR` to the folder containing `final_stage/` and `weather_prediction/`.
