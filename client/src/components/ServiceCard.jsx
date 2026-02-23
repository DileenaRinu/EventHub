import React from 'react';
import { Link } from 'react-router-dom';
import './ServiceCard.css';

const ServiceCard = ({ title, icon, description, delay }) => {
    return (
        <div className="service-card" style={{ animationDelay: delay }}>
            <div className="card-icon">{icon}</div>
            <h3 className="card-title">{title}</h3>
            <p className="card-description">{description}</p>
            <div className="card-overlay">
                <Link to="/login" className="btn-explore">Explore Options</Link>
            </div>
        </div>
    );
};

export default ServiceCard;
