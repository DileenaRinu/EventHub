import React, { useEffect, useState } from 'react';
import API_URL from '../config';
import { useNavigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext'; 
import { useNotification } from '../context/NotificationContext';
import './PremiumPackages.css';

const PremiumPackages = () => {
    const [packages, setPackages] = useState([]);
    const navigate = useNavigate();
    const { notify } = useNotification();
    // const { user } = useAuth(); // Removed assumed AuthContext

    useEffect(() => {
        const fetchPackages = async () => {
            try {
                const res = await fetch(`${API_URL}/api/packages`);
                if (res.ok) {
                    const data = await res.json();
                    setPackages(data);
                }
            } catch (err) {
                console.error("Failed to fetch packages", err);
            }
        };

        fetchPackages();
    }, []);

    if (packages.length === 0) return null;

    return (
        <section className="premium-packages-section">
            <div className="container">
                <div className="section-header">
                    <h2 className="section-title">Premium <span className="highlight">Collections</span></h2>
                    <p className="section-subtitle">Curated experiences for your special moments.</p>
                </div>

                <div className="packages-grid">
                    {packages.map(pkg => (
                        <div key={pkg._id} className="package-card">
                            <div className="package-image-container">
                                <img src={pkg.image} alt={pkg.title} className="package-image" />
                                <div className="package-price-tag">₹{pkg.price.toLocaleString()}</div>
                            </div>
                            <div className="package-content">
                                <h3 className="package-title">{pkg.title}</h3>
                                <p className="package-description">{pkg.description}</p>

                                <div className="package-features">
                                    {pkg.features && pkg.features.length > 0 ? (
                                        <ul>
                                            {pkg.features.map((feature, index) => (
                                                <li key={index}>✓ {feature}</li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <div className="services-list">
                                            <strong>Includes:</strong> {pkg.services.join(', ')}
                                        </div>
                                    )}
                                </div>

                                <button
                                    className="btn btn-primary package-btn"
                                    onClick={() => {
                                        const token = sessionStorage.getItem('token');
                                        if (!token) {
                                            notify('Please login to book a package', 'info');
                                            navigate('/login');
                                        } else {
                                            navigate('/dashboard', { state: { selectedPackage: pkg } });
                                        }
                                    }}
                                >
                                    Book Now
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default PremiumPackages;
