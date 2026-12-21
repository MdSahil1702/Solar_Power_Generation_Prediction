import { useCallback, useEffect, useRef, useState } from "react";
const WORD = "solarPower.ai".split("");
const ORI = [["south", "South", "Faces solar noon. The usual best choice.", 180], ["east", "East", "Strong mornings, softer afternoons.", 90],
  ["west", "West", "Softer mornings, strong afternoons.", 270], ["north", "North", "Away from the sun. Lowest yield.", 0]];
const ART = { south: "+  +  +  +  +  +  +\n  ·  O  O  O  ·\n+  O  O  O  O  O  +\n  ·  O  O  O  ·\n+  +  +  +  +  +  +",
  east: "·  +  O  +  ·  O  +\n+  O  ·  O  +  ·  O\n·  O  +  O  ·  +  ·\n+  ·  O  ·  O  +  O\nO  +  ·  +  ·  O  +",
  north: "+ + + + + + + + +\n+ O O O O O O O +\n+ O + + + + + O +\n+ O O O O O O O +\n+ + + + + + + + +",
  west: "·  #  ·  #  ·  #  ·\n#  O  O  #  O  O  #\n·  #  O  O  O  #  ·\n#  O  O  #  O  O  #\n·  #  ·  #  ·  #  ·" };
const RAIL = [["home", "Home", "⌂"], ["disciplines", "Orientation", "◇"], ["trial", "How it works", "▤"], ["studio", "Prediction studio", "✳"], ["about", "About", "○"], ["contact", "Contact", "↗"]];
const compass = a => ORI.reduce((b, o) => Math.abs(o[3] - a) < Math.abs(b[3] - a) ? o : b)[0];
const clamp01 = v => Math.min(1, Math.max(0, v));
const mix = (a, b, t) => { const f = a.match(/[\da-f]{2}/gi).map(v => parseInt(v, 16)), s = b.match(/[\da-f]{2}/gi).map(v => parseInt(v, 16));
  return "rgb(" + f.map((v, i) => Math.round(v + (s[i] - v) * t)).join(",") + ")"; };
async function api(path, opts = {}) {
  const r = await fetch("/api" + path, { ...opts, headers: { "Content-Type": "application/json" } });
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || "Request failed"); return d;
}
const Table = ({ rows }) => <table><tbody>{rows.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table>;

export default function App() {
  const R = useRef({ l: [] });
  const [states, setStates] = useState([]), [out, setOut] = useState(null), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [copied, setCopied] = useState(false);
  const [f, setF] = useState({ state: "Maharashtra", date: new Date().toISOString().slice(0, 10), panel_tilt: 20, panel_azimuth: 180, wind_gust: 15 });
  const [hist, setHist] = useState([]), [drawer, setDrawer] = useState(false), [health, setHealth] = useState(null), [offline, setOffline] = useState(false);
  const [preview, setPreview] = useState(null), [active, setActive] = useState("home");
  const ori = compass(+f.panel_azimuth), art = preview || ori;
  const loadHist = () => api("/history").then(d => setHist(Array.isArray(d) ? d : Array.isArray(d?.history) ? d.history : [])).catch(() => {});
  const check = () => api("/health").then(d => { setHealth(d); setOffline(false); }).catch(() => setOffline(true));
  useEffect(() => {
    api("/states")
      .then(d => {
        const list = Array.isArray(d) ? d : Array.isArray(d?.states) ? d.states : Array.isArray(d?.data) ? d.data : [];
        setStates(list);
      })
      .catch(() => setStates([]));
    loadHist(); check();
  }, []);

  /* Stable callback refs — avoids touching R.current during render. */
  const setIntro  = useCallback(el => { R.current.intro  = el; }, []);
  const setStage  = useCallback(el => { R.current.stage  = el; }, []);
  const setWord   = useCallback(el => { R.current.word   = el; }, []);
  const setTrial  = useCallback(el => { R.current.trial  = el; }, []);
  const setProg   = useCallback(el => { R.current.prog   = el; }, []);
  const setSteps  = useCallback(el => { R.current.steps  = el; }, []);
  const setVeil   = useCallback(el => { R.current.veil   = el; }, []);
  const setRail   = useCallback(el => { R.current.rail   = el; }, []);
  const setLetter = useCallback(i => el => { R.current.l[i] = el; }, []);

  /* Scroll-led intro: centre-out tint, focused zoom into the last letter, field + blur veil, rail reveal. */
  useEffect(() => {
    const e = R.current, reduce = matchMedia("(prefers-reduced-motion: reduce)"); let ticking = false;
    const update = () => {
      const intro = e.intro, range = Math.max(1, intro.offsetHeight - innerHeight);
      const raw = reduce.matches ? 0 : -intro.getBoundingClientRect().top / range, p = clamp01(raw);
      const rp = reduce.matches ? (scrollY > 8 ? 1 : 0) : clamp01(p / .22), rail = e.rail.style;
      rail.setProperty("--rail-x", (-105 + rp * 105) + "%"); rail.setProperty("--rail-opacity", String(rp));
      rail.setProperty("--rail-visibility", rp > .01 ? "visible" : "hidden"); rail.setProperty("--rail-pointer", rp > .92 ? "auto" : "none");
      if (!reduce.matches) {
        const c = (e.l.length - 1) / 2;
        e.l.forEach((el, i) => { el.style.color = mix("#4d5b4b", "#1d291b", clamp01((p * 2.35 - Math.abs(i - c) * .17) / .86)); });
        e.stage.style.setProperty("--field-opacity", clamp01((p - .48) / .52).toFixed(3));
        e.word.style.setProperty("--intro-scale", (1 + Math.pow(clamp01((p - .12) / .88), 1.7) * 11.2).toFixed(3));
        const fade = clamp01(1 - p * 5.2); [".intro-label", ".intro-bottom", ".intro-hint"].forEach(s => { const x = intro.querySelector(s); if (x) x.style.opacity = String(fade); });
        const v = raw <= 1 ? clamp01((p - .72) / .28) : clamp01(1 - (raw - 1) / .42), vs = e.veil.style;
        vs.setProperty("--transition-opacity", (v * .9).toFixed(3)); vs.setProperty("--transition-tint", (v * .42).toFixed(3)); vs.setProperty("--transition-blur", (v * 15).toFixed(2) + "px");
      } else e.stage.style.setProperty("--field-opacity", "1");
      const rect = e.trial.getBoundingClientRect(), t = Math.min(1, Math.max(0, (innerHeight * .8 - rect.top) / (rect.height * .68)));
      e.prog.style.width = t * 100 + "%"; e.trial.querySelectorAll(".phase").forEach((el, i) => el.classList.toggle("active", t >= i / 4));
      ticking = false;
    };
    const on = () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } };
    addEventListener("scroll", on, { passive: true }); addEventListener("resize", on, { passive: true }); update();
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add("in-view"); io.unobserve(x.target); } }), { threshold: .2 });
    io.observe(e.steps);
    const no = new IntersectionObserver(es => es.forEach(x => x.isIntersecting && setActive(x.target.id)), { rootMargin: "-35% 0px -55% 0px" });
    document.querySelectorAll("main section[id]").forEach(s => no.observe(s));
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); io.disconnect(); no.disconnect(); };
  }, []);

  const set = k => e => setF({ ...f, [k]: e.target.value });
  const toStudio = () => document.getElementById("studio").scrollIntoView({ behavior: "smooth" });
  const submit = async e => { e.preventDefault(); setErr(""); setBusy(true);
    try { setOut(await api("/predict", { method: "POST", body: JSON.stringify(f) })); loadHist(); } catch (x) { setErr(x.message); } setBusy(false); };
  const status = offline ? ["pill bad", "Prediction service offline"] : !health ? ["pill", "Checking prediction service…"] : ["pill ok", `Service ready · ${health.model} · ${health.storage}`];
  const w = out?.result.weather, g = out?.result.geometry;

  return (<>
    <div className="grain" aria-hidden="true" /><div className="transition-veil" ref={setVeil} aria-hidden="true" />
    <aside className="side-rail" ref={setRail}>
      <a className="brand-mark" href="#intro" aria-label="solarPower.ai home"><span>S</span></a><div className="rail-rule" />
      <nav className="rail-nav" aria-label="Main navigation">{RAIL.map(([id, t, ic]) => <a key={id} className={"rail-link" + (active === id ? " active" : "")} href={"#" + id} aria-label={t} title={t}><span>{ic}</span></a>)}</nav>
      <div className="rail-bottom"><span className="rail-dot" /><span>PV / 01</span></div></aside>
    <div className="topbar"><span className="topbar-kicker">SOLAR POWER PREDICTION STUDIO</span>
      <div className="topbar-actions"><span className="topbar-status"><i /> {offline ? "SERVICE OFFLINE" : "SYSTEM ONLINE"}</span>
        <div id="navR"><button className="nbtn fill" onClick={() => { setDrawer(true); loadHist(); }}>History</button></div></div></div>

    <section className="intro" id="intro" ref={setIntro} aria-label="solarPower.ai introduction"><div className="intro-stage" ref={setStage}>
      <div className="intro-label"><span /> SOLAR POWER PREDICTION STUDIO</div>
      <div className="intro-word" ref={setWord} aria-label="solarPower.ai">{WORD.map((c, i) => <span key={i} ref={setLetter(i)}>{c}</span>)}</div>
      <div className="intro-bottom"><span>Scroll to enter.</span><a href="#home">Step inside <b>↘</b></a></div>
      <div className="intro-hint">KNOW YOUR SUN, PLAN YOUR POWER</div></div></section>

    <main>
      <section className="hero section-dark" id="home"><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
        <div className="section-inner hero-inner"><div className="eyebrow light"><span /> EVERY RAY. ONE CLEAR NUMBER.</div>
          <h1>Step inside how<br /><em>solarPower.ai predicts.</em></h1>
          <p className="hero-copy">Choose a place, a date and your panel angle. We predict the weather, work out the sun’s position and estimate your power at solar noon.</p>
          <div className="hero-actions"><a className="btn btn-cream" href="#studio">Open the prediction studio <b>↗</b></a><a className="text-link light-link" href="#disciplines">Explore the experience <span>↓</span></a></div>
          <div className="hero-foot"><span>01 / THE PREDICTION STUDIO</span><span>BUILT FOR CLARITY <b>✳</b></span></div></div></section>

      <section className="discipline section-cream" id="disciplines"><div className="section-inner"><div className="eyebrow"><span /> WHAT YOU CHOOSE</div>
        <div className="discipline-heading"><div><h2>One panel.<br /><em>Four orientations.</em></h2></div>
          <p>Pick the direction your panel faces. solarPower.ai works out the sun’s angle and what it means for your power.</p></div>
        <div className="discipline-layout"><div className="tone-list">
          {ORI.map(([k, n, d, a], i) => <button key={k} className={"tone-row" + (ori === k ? " active" : "")} onMouseEnter={() => setPreview(k)} onFocus={() => setPreview(k)} onMouseLeave={() => setPreview(null)}
            onClick={() => { setF({ ...f, panel_azimuth: a }); toStudio(); }}><span className="tone-num">0{i + 1}</span><span className="tone-title">{n}</span><span className="tone-desc">{d}</span><b>↗</b></button>)}
          <a className="view-link" href="#studio">TRY AN ORIENTATION <span>→</span></a></div>
          <div className="tone-visual"><div className="visual-top"><span>PANEL / PROFILE</span><span>{art.toUpperCase()}</span></div>
            <div className="ascii-art shift" key={art} aria-hidden="true">{ART[art].split("\n").map((l, i) => <span key={i}>{l}<br /></span>)}</div>
            <div className="visual-bottom"><span>SOLAR GEOMETRY ENGINE</span><span>EST. 2026</span></div></div></div></div></section>

      <section className="trial section-dark" id="trial" ref={setTrial}><div className="section-inner"><div className="eyebrow light"><span /> THE PROCESS</div>
        <h2>From location<br />to <em>clear forecast.</em></h2><p className="section-lead light-copy">A simple, focused workflow that puts your panel first.</p>
        <div className="timeline"><div className="timeline-line"><span ref={setProg} /></div>
          {[["Pick your place", "Choose a state, a date, and your panel tilt and orientation."], ["Predict the weather", "A weather model estimates seven variables for that place and date."],
            ["Calculate the sun", "Zenith, azimuth and the angle of incidence are worked out at solar noon."], ["Read your power", "The generation model returns your power in kW at solar noon."]]
            .map(([t, d], i) => <article className={"phase" + (i ? "" : " active")} key={t}><i /><small>PHASE 0{i + 1}</small><h3>{t}</h3><p>{d}</p></article>)}</div>
        <div className="trial-foot"><span>YOUR PANEL, YOUR FORECAST</span><span>SCROLL TO EXPLORE ↓</span></div></div></section>

      <section className="maturity section-cream"><div className="section-inner"><div className="eyebrow"><span /> MADE TO BE USEFUL</div>
        <div className="maturity-head"><h2>Small inputs.<br /><em>Better forecasts.</em></h2><p>Start with where your panel is and which way it faces. We handle the weather and the solar angles.</p></div>
        <div className="steps" ref={setSteps}>{[["Enter", "Your state, date and panel angle."], ["Weather", "Seven variables predicted."], ["Geometry", "Zenith, azimuth, incidence."], ["Power", "Your kW at solar noon."]]
          .map(([t, d], i) => <article key={t}><div className={"step-bar bar-" + (i + 1)}><span>0{i + 1}</span></div><h3>{t}</h3><p>{d}</p></article>)}</div></div></section>

      <section className="studio section-blush" id="studio"><div className="section-inner"><div className="eyebrow"><span /> THE solarPower.ai TOOL</div>
        <div className="studio-head"><div><h2>Your panel.<br /><em>Forecasted.</em></h2><p>Enter your location and panel details, and we predict the power at solar noon.</p></div><span className={status[0]}><i /><b>{status[1]}</b></span></div>
        <form onSubmit={submit}>
          <section className="tones" aria-label="Choose panel orientation">{ORI.map(([k, n, , a]) => <button type="button" key={k} className={ori === k && +f.panel_azimuth === a ? "active" : ""} onClick={() => setF({ ...f, panel_azimuth: a })}>{n} · {a}°</button>)}</section>
          <section className="grid">
            <div className="card"><div className="bar"><span>01 / PANEL INPUTS</span><small>5 fields</small></div>
              <div className="fields">
                <label className="w">State or union territory<select value={f.state} onChange={set("state")}>{states.length ? states.map(s => <option key={s}>{s}</option>) : <option value={f.state}>{f.state}</option>}</select></label>
                <label>Date<input type="date" value={f.date} onChange={set("date")} required /></label>
                <label>Wind gust<input type="number" min="0" value={f.wind_gust} onChange={set("wind_gust")} required /></label>
                <label>Tilt (0–90°)<input type="number" min="0" max="90" value={f.panel_tilt} onChange={set("panel_tilt")} required /></label>
                <label>Orientation (0–360°)<input type="number" min="0" max="360" value={f.panel_azimuth} onChange={set("panel_azimuth")} required /></label></div>
              <div className="card-foot"><span>ALL VALUES VALIDATED BY THE SERVER</span><span>INPUT</span></div></div>
            <div className="card out"><div className="bar"><span>02 / PREDICTED POWER</span><small>{out ? "at solar noon" : "—"}</small></div>
              {out ? <div className="result done"><div className="big">{out.result.predicted_power_kw.toLocaleString()}<small> kW</small></div><p>Solar noon {out.result.solar_noon} · {out.input.state} · {out.input.date}</p></div> : <div className="result">Your result will appear here.</div>}
              <div className={"loader" + (busy ? " on" : "")}><span /><span /><span /></div>
              <div className="card-foot"><span>YOUR FORECAST</span><span>OUTPUT</span></div></div></section>
          <div className="actions"><button className="primary" disabled={busy}>Predict power <span>↗</span></button>
            <button type="button" className="ghost" disabled={!out} onClick={async () => { try { await navigator.clipboard.writeText(out.result.predicted_power_kw + " kW"); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { setErr("Clipboard access is unavailable in this browser."); } }}>{copied ? "Copied ✓" : "Copy result"}</button>
            <button type="button" className="ghost" onClick={() => { setOut(null); setErr(""); }}>Clear</button><small>{out ? "saved to history" : ""}</small></div>
          <p className="err" role="alert">{err}</p></form>
        {out && <section className="grid results"><div className="card s"><div className="bar"><span>03 / PREDICTED WEATHER</span></div><Table rows={[["Max temperature", w.tmax], ["Min temperature", w.tmin], ["Wind speed", w.wind_speed], ["Solar radiation", w.solar_radiation], ["Relative humidity", w.rh2m + "%"], ["Cloud cover", w.cloud_cover + "%"], ["Pressure", w.atmospheric_pressure]]} /></div>
          <div className="card s"><div className="bar"><span>04 / SOLAR GEOMETRY</span></div><Table rows={[["Zenith", g.zenith + "°"], ["Azimuth", g.azimuth + "°"], ["Incidence angle", g.incidence + "°"], ["Solar noon", out.result.solar_noon], ["Panel tilt", out.input.panel_tilt + "°"], ["Orientation", `${compass(out.input.panel_azimuth)} (${out.input.panel_azimuth}°)`]]} /></div></section>}</div></section>

      <section className="about section-cream" id="about"><div className="section-inner about-inner"><div className="eyebrow"><span /> A MORE HONEST APPROACH</div>
        <h2>Technology should<br />make solar <em>easier to plan.</em></h2>
        <p>Two models work in sequence. A weather model (Gradient Boosting and Random Forest, 131,508 records, 2016–2025) estimates seven variables. A generation model (Extra Trees, 4,213 records, 10 features) turns that weather and the sun’s position into power.</p>
        <div className="met"><div><b>0.79</b><span>R² SCORE</span></div><div><b>266.72</b><span>MAE (KW)</span></div><div><b>434.62</b><span>RMSE (KW)</span></div></div>
        <ul className="limits"><li>Weather is a seasonal pattern from history, not a live forecast.</li><li>Output is power in kW at solar noon, not daily energy in kWh.</li><li>Cloud cover stands in for low cloud cover; pressure and radiation come from the weather model.</li><li>R² comes from a random split, so it does not prove accuracy on future dates.</li></ul>
        <a className="view-link" href="#studio">EXPERIENCE solarPower.ai <span>→</span></a></div></section>

      <section className="contact section-dark" id="contact"><div className="section-inner contact-inner"><div className="eyebrow light"><span /> READY WHEN YOU ARE</div>
        <h2>Make your next<br />panel <em>count.</em></h2><a className="btn btn-cream" href="#studio">Go to the prediction studio <b>↗</b></a>
        <div className="footer-line"><span>solarPower.ai © 2026</span><span>SOLAR POWER PREDICTION STUDIO</span><a href="#intro">BACK TO TOP ↑</a></div></div></section>
    </main>

    <aside className={"drawer" + (drawer ? " on" : "")}><div className="bar"><span>Your history</span><button className="linkbtn" onClick={() => setDrawer(false)}>✕</button></div>
      {!hist.length ? <p className="empty">No saved results yet.</p> : hist.map(h => <div className="item" key={h.id}>
        <div className="top"><span>{h.input.state}</span><span>{new Date(h.createdAt).toLocaleString()}</span></div>
        <p>{h.result.predicted_power_kw} kW · tilt {h.input.panel_tilt}° · {h.input.panel_azimuth}° · {h.input.date}</p>
        <div className="row"><button className="nbtn" onClick={() => { setF(h.input); setOut({ input: h.input, result: h.result }); setDrawer(false); toStudio(); }}>Use</button>
          <button className="nbtn" onClick={async () => { await api("/history/" + h.id, { method: "DELETE" }).catch(() => {}); loadHist(); }}>Delete</button></div></div>)}</aside></>);
}