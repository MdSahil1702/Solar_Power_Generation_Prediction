import "dotenv/config";
import express from "express";
import cors from "cors";
import { predict, getStates, getHealth } from "./predictor.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/states", async (_, res) => {
  try { res.json(await getStates()); }
  catch (e) { res.status(502).json({ error: e.message }); }
});

app.post("/api/predict", async (req, res) => {
  const { state, date, panel_tilt, panel_azimuth, wind_gust } = req.body;
  const tilt = Number(panel_tilt), az = Number(panel_azimuth), gust = Number(wind_gust);

  try {
    if (!(await getStates()).includes(state))
      return res.status(400).json({ error: "Choose a valid state or union territory." });
  } catch (e) {
    return res.status(502).json({ error: e.message });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || ""))
    return res.status(400).json({ error: "Choose a valid date." });
  if (!(tilt >= 0 && tilt <= 90))
    return res.status(400).json({ error: "Panel tilt must be 0–90°." });
  if (!(az >= 0 && az <= 360))
    return res.status(400).json({ error: "Orientation must be 0–360°." });
  if (!(gust >= 0))
    return res.status(400).json({ error: "Wind gust must be 0 or more." });

  try {
    const input = { state, date, panel_tilt: tilt, panel_azimuth: az, wind_gust: gust };
    const result = await predict(input);
    res.json({ input, result });
  } catch (e) {
    res.status(502).json({ error: "Prediction failed: " + e.message });
  }
});

app.get("/api/health", async (_, res) => {
  try { res.json(await getHealth()); }
  catch (e) { res.status(503).json({ error: e.message }); }
});

app.listen(process.env.PORT || 5000, () => console.log("API on :5000"));