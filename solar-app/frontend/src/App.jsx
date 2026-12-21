
function App() {
  return (
    <main>
      <nav className="navbar">
        <a href="#" className="logo">solarPower.ai</a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#how-it-works">How it works</a>
          <a href="#prediction">Prediction</a>
        </div>

        <a href="#prediction" className="nav-button">
          Get Prediction ↗
        </a>
      </nav>

      <section className="hero" id="home">
        <div className="hero-content">
          <p className="eyebrow">
            SOLAR INTELLIGENCE · POWERED BY MACHINE LEARNING
          </p>

          <h1>
            Predict the sun.
            <br />
            <span>Power the future.</span>
          </h1>

          <p className="hero-description">
            Explore solar power generation predictions using
            historical weather patterns, solar geometry, and
            machine learning.
          </p>

          <div className="hero-actions">
            <a href="#prediction" className="primary-button">
              Explore prediction ↗
            </a>

            <a href="#how-it-works" className="secondary-button">
              Discover how it works ↓
            </a>
          </div>
        </div>

        <div className="hero-visual">
          <div className="sun"></div>
          <div className="orbit orbit-one"></div>
          <div className="orbit orbit-two"></div>

          <div className="visual-label">
            <span>01 / SOLAR POTENTIAL</span>
            <strong>Data meets sunlight.</strong>
          </div>
        </div>
      </section>

      <section className="intro-strip" id="about">
        <p>AN INTELLIGENT APPROACH TO SOLAR POWER PREDICTION</p>
        <span>
          Understand the conditions. Estimate the generation.
          Make informed solar decisions.
        </span>
      </section>

      <section className="placeholder-section" id="how-it-works">
        <p className="eyebrow">THE PROCESS</p>
        <h2>From weather data to solar power predictions.</h2>
      </section>

      
<section className="prediction-section" id="prediction">
  <div className="prediction-heading">
    <p className="eyebrow">PREDICTION STUDIO / 01</p>
    <h2>Explore your solar potential.</h2>
    <p>
      Enter your location and panel configuration to estimate
      solar power generation.
    </p>
  </div>

  <form className="prediction-form">
    <div className="form-grid">
      <div className="form-group">
        <label htmlFor="state">State / Union Territory</label>
        <select id="state" name="state" defaultValue="Maharashtra">
          <option value="Maharashtra">Maharashtra</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="date">Prediction date</label>
        <input
          type="date"
          id="date"
          name="date"
          defaultValue="2026-12-21"
        />
      </div>

      <div className="form-group">
        <label htmlFor="panel_tilt">Panel tilt (°)</label>
        <input
          type="number"
          id="panel_tilt"
          name="panel_tilt"
          min="0"
          max="90"
          defaultValue="20"
        />
      </div>

      <div className="form-group">
        <label htmlFor="panel_azimuth">Panel azimuth (°)</label>
        <input
          type="number"
          id="panel_azimuth"
          name="panel_azimuth"
          min="0"
          max="360"
          defaultValue="180"
        />
      </div>

      <div className="form-group">
        <label htmlFor="wind_gust">Wind gust (m/s)</label>
        <input
          type="number"
          id="wind_gust"
          name="wind_gust"
          min="0"
          step="any"
          defaultValue="15"
        />
      </div>
    </div>

    <button type="submit" className="primary-button">
      Generate prediction ↗
    </button>
  </form>
</section>

    </main>
  );
}

export default App;
