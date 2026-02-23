import React from 'react';
import ServiceCard from './ServiceCard';
import './Services.css';

const servicesData = [
    {
        title: 'Photography',
        icon: '📸',
        description: 'Capture every moment with our professional photographers.',
        delay: '0.1s'
    },
    {
        title: 'Catering',
        icon: '🍲',
        description: 'Delicious menus tailored to your event themes and preferences.',
        delay: '0.2s'
    },
    {
        title: 'Emcee',
        icon: '🎤',
        description: 'Engaging hosts to keep your event lively and organized.',
        delay: '0.3s'
    },
    {
        title: 'Cake',
        icon: '🎂',
        description: 'Custom designed cakes that look as good as they taste.',
        delay: '0.4s'
    },
    {
        title: 'Venue',
        icon: '🏛️',
        description: 'Perfect venues for weddings, parties, and corporate events.',
        delay: '0.5s'
    },
    {
        title: 'Decor',
        icon: '✨',
        description: 'Stunning decorations to transform your venue into a magical space.',
        delay: '0.6s'
    }
];

const Services = () => {
    return (
        <section id="services" className="services">
            <div className="container">
                <div className="section-header">
                    <h2 className="section-title">Our <span className="highlight">Services</span></h2>
                    <p className="section-subtitle">Everything you need for a perfect event, all in one place.</p>
                </div>

                <div className="services-grid">
                    {servicesData.map((service, index) => (
                        <ServiceCard key={index} {...service} />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Services;
