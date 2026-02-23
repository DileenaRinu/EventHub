import React from 'react';
import { servicesData } from '../../data/servicesData';

// Using the specific image requested by user
const cateringImage = '/images/Restaurant Logo.jpg';

const ServiceSelection = ({ eventName, onSelectService, onBack }) => {
    return (
        <div className="service-selection">
            <button onClick={onBack} style={{ background: 'transparent', border: 'none', color: '#6b7280', cursor: 'pointer', marginBottom: '1.5rem', fontSize: '1rem' }}>← Back to Events</button>

            <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Services for {eventName}</h2>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '2rem',
                justifyContent: 'center'
            }}>
                {servicesData.map(service => (
                    <div key={service.id} className="service-card" style={{
                        background: 'white',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                        cursor: 'pointer',
                        transition: 'transform 0.2s'
                    }}
                        onClick={() => onSelectService(service.title.toLowerCase().includes('catering') ? 'catering' : 'other')}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    >
                        <div style={{ height: '250px', overflow: 'hidden', borderBottom: '1px solid #eee' }}>
                            <img
                                src={service.title === 'Catering Services' ? cateringImage : service.image}
                                alt={service.title}
                                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=2070&auto=format&fit=crop' }}
                                style={{ width: '100%', height: '100%', objectFit: 'cover', padding: service.title === 'Catering Services' ? '1rem' : '0' }}
                            />
                        </div>
                        <div style={{ padding: '1.5rem', textAlign: 'center' }}>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: '#1f2937' }}>{service.title}</h3>
                            <p style={{ color: '#6b7280' }}>
                                {service.description}
                            </p>
                            <button style={{
                                marginTop: '1rem',
                                padding: '0.5rem 1.5rem',
                                background: '#d35400',
                                color: 'white',
                                border: 'none',
                                borderRadius: '20px',
                                fontWeight: '600'
                            }}>
                                {service.title.toLowerCase().includes('catering') ? 'View Cuisines' : 'View Details'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ServiceSelection;
