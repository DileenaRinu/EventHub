import React from 'react';

const DashboardServiceCard = ({ title, image, description, options, onAction }) => {
    return (
        <div className="service-card-dashboard" style={{
            background: 'white',
            borderRadius: '12px',
            overflow: 'hidden',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            transition: 'transform 0.3s ease',
            display: 'flex',
            flexDirection: 'column',
            height: '100%'
        }}>
            <div className="card-image" style={{ height: '200px', overflow: 'hidden' }}>
                <img
                    src={image}
                    alt={title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
            </div>
            <div className="card-content" style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: '#1f2937' }}>{title}</h3>
                <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1rem' }}>{description}</p>

                <div className="card-options" style={{ marginBottom: '1.5rem' }}>
                    <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: '#9ca3af', marginBottom: '0.5rem' }}>Options:</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        {options.map((opt, idx) => (
                            <span key={idx} style={{
                                background: '#f3f4f6',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '9999px',
                                fontSize: '0.8rem',
                                color: '#4b5563'
                            }}>
                                {opt}
                            </span>
                        ))}
                    </div>
                </div>

                <div style={{ marginTop: 'auto' }}>
                    <button
                        onClick={onAction}
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            background: '#4f46e5',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'background 0.2s'
                        }}
                    >
                        View Details
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DashboardServiceCard;
