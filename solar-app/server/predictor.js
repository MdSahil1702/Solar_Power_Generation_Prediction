// ===== ML INTEGRATION POINT =====
// Calls the FastAPI backend (main.py) that wraps predict_solar_power() and predict_weather().
export const ML_API_URL = (process.env.ML_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const TIMEOUT_MS = Number(process.env.ML_API_TIMEOUT_MS || 60000);

async function ml(path, options = {}) {
  let res;
  try {
    res = await fetch(ML_API_URL + path, {
      ...options,
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (e) {
    throw new Error(`ML service unreachable at ${ML_API_URL} (${e.message}). Is uvicorn running?`);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // FastAPI errors look like { detail: "..." } or { detail: [{ msg, loc }, ...] }
    const d = data.detail;
    const msg = Array.isArray(d) ? d.map(x => `${(x.loc || []).slice(-1)[0]}: ${x.msg}`).join("; ") : d;
    throw new Error(msg || `ML service returned ${res.status}`);
  }
  return data;
}

// ---- states (cached for 10 minutes) ----
let statesCache = { at: 0, list: [] };
export async function getStates() {
  if (Date.now() - statesCache.at < 600000 && statesCache.list.length) return statesCache.list;
  const list = await ml("/api/states");
  statesCache = { at: Date.now(), list };
  return list;
}

export const getHealth = () => ml("/api/health");

// ---- helpers to match the shape the React client expects ----
const num = (v, dp = 2) => (Number.isFinite(Number(v)) ? +Number(v).toFixed(dp) : null);

// Map whatever column names predict_weather() returns onto the 7 keys the UI shows.
// Exact aliases are tried first, then a looser pattern match on the column name.
const WEATHER_ALIASES = {
  tmax: [["tmax", "t2m_max", "temp_max", "max_temperature", "temperature_max"], /(t(2m)?_?max|max.*temp|temp.*max)/],
  tmin: [["tmin", "t2m_min", "temp_min", "min_temperature", "temperature_min"], /(t(2m)?_?min|min.*temp|temp.*min)/],
  wind_speed: [["wind_speed", "ws2m", "windspeed", "ws10m"], /(wind.*speed|^ws)/],
  solar_radiation: [["solar_radiation", "allsky_sfc_sw_dwn", "radiation", "ghi"], /(radiation|sw_dwn|irradiance|ghi)/],
  rh2m: [["rh2m", "relative_humidity", "humidity", "rh"], /(rh2m|humid)/],
  cloud_cover: [["cloud_cover", "cloud_amt", "cloudcover", "clouds"], /cloud/],
  atmospheric_pressure: [["atmospheric_pressure", "ps", "pressure", "surface_pressure"], /(pressure|^ps$)/],
};
function normalizeWeather(raw = {}) {
  const lower = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k.toLowerCase(), v]));
  const used = new Set(), out = {};
  for (const [key, [names, pattern]] of Object.entries(WEATHER_ALIASES)) {
    const hit = names.find(n => n in lower) || Object.keys(lower).find(n => !used.has(n) && pattern.test(n));
    if (hit) used.add(hit);
    out[key] = hit ? num(lower[hit]) : null;
  }
  return out;
}

// solar_noon may arrive as "2025-06-01 12:34:56+05:30" or "12:34:56"; show "12:34 PM".
function formatSolarNoon(s) {
  const m = String(s).match(/(\d{1,2}):(\d{2})(?::\d{2})?(?:\.\d+)?\s*(AM|PM)?/i);
  if (!m) return String(s);
  if (m[3]) return `${+m[1]}:${m[2]} ${m[3].toUpperCase()}`;
  const h = +m[1];
  return `${h % 12 || 12}:${m[2]} ${h >= 12 ? "PM" : "AM"}`;
}

export async function predict({ state, date, panel_tilt, panel_azimuth, wind_gust }) {
  const { result } = await ml("/api/predict", {
    method: "POST",
    body: JSON.stringify({ state, date, panel_tilt, panel_azimuth, wind_gust }),
  });
  return {
    predicted_power_kw: num(result.predicted_power_kw),
    solar_noon: formatSolarNoon(result.solar_noon),
    weather: normalizeWeather(result.weather),
    geometry: {
      zenith: num(result.geometry.zenith),
      azimuth: num(result.geometry.azimuth),
      incidence: num(result.geometry.incidence),
    },
  };
}
