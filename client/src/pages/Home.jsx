import React, { useState, useEffect } from 'react';
import Hero from '../components/Hero';
import Services from '../components/Services';
import About from '../components/About';
import Contact from '../components/Contact';
import PremiumPackages from '../components/PremiumPackages';
import API_URL from '../config';

const Home = () => {
    const [stats, setStats] = useState({ averageRating: 0, totalReviews: 0 });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await fetch(`${API_URL}/api/bookings/public/stats`);
                if (res.ok) {
                    const data = await res.json();
                    setStats(data);
                }
            } catch (err) {
                console.error("Failed to fetch stats:", err);
            }
        };
        fetchStats();
    }, []);

    return (
        <div className="home-page">
            <Hero />

            {/* Trust/Rating Banner */}
            {stats.totalReviews > 0 && (
                <div style={{ background: '#fef3c7', padding: '1rem', textAlign: 'center', color: '#92400e', fontWeight: '500' }}>
                    <span style={{ fontSize: '1.2rem', marginRight: '0.5rem' }}>★</span>
                    Trusted by <strong>{stats.totalReviews}+</strong> happy customers with an average rating of <strong>{stats.averageRating}/5</strong>
                </div>
            )}

            <PremiumPackages />
            <Services />
            <About />
            <Contact />
        </div>
    );
};

export default Home;
