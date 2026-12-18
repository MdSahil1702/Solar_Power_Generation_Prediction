import "./App.css";

import { useEffect, useState } from "react";
import {
  Sun,
  ArrowDown,
  ArrowUpRight,
  Compass,
  CalendarDays,
  Zap,
} from "lucide-react";

function Navbar() {
  return (
    <nav className="navbar">
      <a href="#" className="brand">
        <Sun size={23} />
        <span>Sunnoon</span>
      </a>

      <div className="nav-links">
        <a href="#how-it-works">How it works</a>
        <a href="#about">About</a>
        <a href="#prediction" className="nav-button">
          Get started <ArrowUpRight size={16} />
        </a>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <section className="hero">
      <div className="hero-content">
        <span className="eyebrow">
          <Sun size={15} /> SOLAR POWER PREDICTION
        </span>

        <h1>
          Understand the sun.
          <br />
          <span>Predict your power.</span>
        </h1>

        <p>
          Explore how sunlight, weather and your solar panel
          configuration come together to estimate solar power
          at solar noon.
        </p>

        <a href="#prediction" className="primary-button">
          Start prediction <ArrowUpRight size={18} />
        </a>
      </div>

      <div className="hero-visual">
        <div className="sun-glow">
          <Sun size={110} strokeWidth={1} />
        </div>
        <div className="orbit orbit-one" />
        <div className="orbit orbit-two" />

        <div className="visual-label label-top">
          <Sun size={16} /> Solar energy
        </div>

        <div className="visual-label label-bottom">
          <Zap size={16} /> Smarter predictions
        </div>
      </div>

      <a href="#how-it-works" className="scroll-indicator">
        <span>SCROLL TO EXPLORE</span>
        <ArrowDown size={17} />
      </a>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="how-section" id="how-it-works">
      <div className="section-heading">
        <span className="eyebrow">THE SCIENCE BEHIND IT</span>
        <h2>
          Every ray of sunlight
          <br />
          tells a story.
        </h2>
        <p>
          Solar power depends on more than just sunshine.
          The sun's position, local weather and panel
          orientation all play an important role.
        </p>
      </div>

      <div className="science-grid">
        <div className="science-card">
          <div className="science-icon">
            <Sun size={25} />
          </div>
          <span>01</span>
          <h3>Sun position</h3>
          <p>
            We calculate solar noon, zenith, azimuth
            and the angle at which sunlight reaches
            your panel.
          </p>
        </div>

        <div className="science-card">
          <div className="science-icon">
            <CalendarDays size={25} />
          </div>
          <span>02</span>
          <h3>Weather conditions</h3>
          <p>
            Historical weather patterns help estimate
            temperature, radiation, humidity and
            cloud cover for your selected date.
          </p>
        </div>

        <div className="science-card">
          <div className="science-icon">
            <Compass size={25} />
          </div>
          <span>03</span>
          <h3>Panel configuration</h3>
          <p>
            Your panel's tilt and orientation help
            determine how effectively it receives
            incoming sunlight.
          </p>
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="about-section" id="about">
      <span className="eyebrow">ABOUT SUNNOON</span>
      <h2>Data meets sunlight.</h2>
      <p>
        Sunnoon combines machine learning and solar
        geometry to estimate solar power generation
        using your location, date and panel settings.
      </p>
    </section>
  );
}

function PredictionPreview() {
  return (
    <section className="prediction-preview" id="prediction">
      <span className="eyebrow">YOUR SOLAR JOURNEY</span>
      <h2>Ready to explore your solar potential?</h2>
      <p>
        Choose your location, date and panel configuration
        to get started.
      </p>
      <span className="coming-soon">Prediction form coming next</span>
    </section>
  );
}

export default function App() {
  // eslint-disable-next-line no-unused-vars
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="app">
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <PredictionPreview />
        <About />
      </main>

      <footer className="footer">
        <span>☀ Sunnoon</span>
        <p>Understand the sun. Predict your power.</p>
        <small>Solar power prediction project</small>
      </footer>
    </div>
  );
}
