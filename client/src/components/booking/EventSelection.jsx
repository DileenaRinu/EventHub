import React from 'react';
import { eventPackages } from '../../data/eventPackages';

const EventSelection = ({ onSelectEvent }) => {
    return (
        <div className="event-selection">
            <h3 style={{ marginBottom: '2rem', textAlign: 'center' }}>Choose Your Event Type</h3>
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '2rem'
            }}>
                {eventPackages.map(pkg => (
                    <div key={pkg.id} className="service-card-dashboard" style={{
                        background: 'white',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                        transition: 'transform 0.3s ease',
                        cursor: 'pointer'
                    }}
                        onClick={() => onSelectEvent(pkg)}
                    >
                        <div style={{ height: '200px', overflow: 'hidden' }}>
                            <img src={pkg.image} alt={pkg.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        <div style={{ padding: '1.5rem' }}>
                            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: '#1f2937' }}>{pkg.title}</h3>
                            <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1rem' }}>{pkg.description}</p>

                            <button style={{
                                marginTop: '1rem',
                                width: '100%',
                                padding: '0.75rem',
                                background: '#4f46e5',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                fontWeight: '600',
                            }}>
                                Select Event
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default EventSelection;
