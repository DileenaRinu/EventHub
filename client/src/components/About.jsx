import React from 'react';
import './About.css';

const About = () => {
    return (
        <section id="about" className="about-section">
            <div className="container">
                <div className="about-content">
                    <h2 className="section-title">About <span className="highlight">EventHub</span></h2>
                    <div className="title-divider"></div>

                    <div className="about-grid">
                        <div className="about-text">
                            <h3>Our Legacy of Elegance</h3>
                            <p>
                                Founded on the principles of precision and passion, EventHub has been orchestrating
                                every event is a unique story waiting to be told.
                            </p>
                            <p className="service-highlight">
                                <strong>We proudly serve clients across all districts of Kerala</strong>, bringing our
                                signature elegance to your doorstep, wherever you are.
                            </p>
                            <p>
                                Our team of seasoned professionals brings decades of collective experience, ensuring
                                that from the first consultation to the final toast, your event is executed flawlessly.
                            </p>
                            <div className="stats-row">
                                <div className="stat-item">
                                    <span className="stat-number">500+</span>
                                    <span className="stat-label">Events</span>
                                </div>
                                <div className="stat-item">
                                    <span className="stat-number">50+</span>
                                    <span className="stat-label">Awards</span>
                                </div>
                                <div className="stat-item">
                                    <span className="stat-number">10k+</span>
                                    <span className="stat-label">Guests</span>
                                </div>
                            </div>
                        </div>

                        {/* Image removed as per user request */}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default About;
