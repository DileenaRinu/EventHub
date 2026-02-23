import React from 'react';
import './Contact.css';

const Contact = () => {
    return (
        <section id="contact" className="contact-section">
            <div className="container">
                <h2 className="section-title">Get in <span className="highlight">Touch</span></h2>
                <div className="title-divider center"></div>

                <div className="contact-wrapper">
                    <div className="contact-info">
                        <div className="info-card">
                            <h3>Visit Us</h3>
                            <p>2nd Floor, Horizon Tower,<br />MG Road, Kochi, Kerala 682016</p>
                        </div>
                        <div className="info-card">
                            <h3>Call Us</h3>
                            <p>+91 98460 12345<br />0484 234 5678</p>
                        </div>
                        <div className="info-card">
                            <h3>Email Us</h3>
                            <p>concierge@eventhub.com<br />support@eventhub.com</p>
                        </div>
                    </div>

                    <div className="contact-form-container">
                        <h3 className="form-title">Have a Question? Send us an Enquiry</h3>
                        <p className="form-subtitle">Our team will get back to you within 24 hours.</p>
                        <form className="contact-form">
                            <div className="form-group">
                                <input type="text" placeholder="Your Name" />
                            </div>
                            <div className="form-group">
                                <input type="email" placeholder="Your Email" />
                            </div>
                            <div className="form-group">
                                <textarea rows="5" placeholder="Your Message"></textarea>
                            </div>
                            <button type="button" className="btn btn-primary">Send Message</button>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Contact;
