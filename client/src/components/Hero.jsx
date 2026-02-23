import React from 'react';
import './Hero.css';

const Hero = () => {
  return (
    <section className="hero">
      <div className="hero-overlay"></div>
      <div className="container hero-container">
        <div className="hero-content">
          <h1 className="hero-title">
            Crafting Unforgettable Experiences
          </h1>
          <div className="hero-divider"></div>
          <p className="hero-subtitle">
            Experience the art of celebration with EventHub. We curate luxurious events with precision, elegance, and style.
          </p>
          <div className="hero-cta">
            <a href="#services" className="btn btn-primary">Our Services</a>
            <a href="/register" className="btn btn-secondary">Begin Your Journey</a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
