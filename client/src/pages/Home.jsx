import React, { useState, useEffect } from 'react';
import Hero from '../components/Hero';
import Services from '../components/Services';
import About from '../components/About';
import PremiumPackages from '../components/PremiumPackages';
import API_URL from '../config';
import '../components/RatingBanner.css';

const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalf = rating - fullStars >= 0.3;

    for (let i = 1; i <= 5; i++) {
        if (i <= fullStars) {
            stars.push(<span key={i} className="star-filled">★</span>);
        } else if (i === fullStars + 1 && hasHalf) {
            stars.push(<span key={i} className="star-half">★</span>);
        } else {
            stars.push(<span key={i} className="star-empty">★</span>);
        }
    }
    return stars;
};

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

            {/* Rating Banner */}
            <section className="rating-banner">
                <div className="rating-banner-content">
                    <span className="rating-banner-label">Customer Satisfaction</span>
                    <div className="rating-banner-stars">
                        {renderStars(stats.averageRating)}
                    </div>
                    {stats.totalReviews > 0 ? (
                        <>
                            <div className="rating-banner-score">
                                <span className="score-value">{stats.averageRating}</span>
                                <span className="score-max">/ 5</span>
                            </div>
                            <div className="rating-banner-divider"></div>
                            <p className="rating-banner-reviews">
                                Based on <strong>{stats.totalReviews}</strong> verified {stats.totalReviews === 1 ? 'review' : 'reviews'}
                            </p>
                        </>
                    ) : (
                        <>
                            <div className="rating-banner-divider"></div>
                            <p className="rating-banner-empty">Be the first to share your experience with us!</p>
                        </>
                    )}
                </div>
            </section>

            <PremiumPackages />
            <Services />
            <About />
        </div>
    );
};

export default Home;
