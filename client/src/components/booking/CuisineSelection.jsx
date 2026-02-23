import React from 'react';
import { cuisineData } from '../../data/cuisineData';

const CuisineSelection = ({ onBack }) => {

    const handleInquiry = (cuisine) => {
        // alert removed as per user request
        console.log(`User selected ${cuisine}`);
        // Maybe we just want to proceed? Or show a subtle UI change?
        // For now, removing the annoyance.
    };

    return (
        <div className="cuisine-selection">
            <button onClick={onBack} style={{ background: 'transparent', border: 'none', color: '#6b7280', cursor: 'pointer', marginBottom: '1.5rem', fontSize: '1rem' }}>← Back to Services</button>

            <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Choose Your Cuisine</h2>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '2rem'
            }}>
                {cuisineData.map(cuisine => (
                    <div key={cuisine.id} style={{
                        background: 'white',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                        display: 'flex',
                        flexDirection: 'column'
                    }}>
                        <div style={{ height: '180px', overflow: 'hidden' }}>
                            <img src={cuisine.image} alt={cuisine.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: '#1f2937' }}>{cuisine.title}</h3>
                            <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1rem' }}>{cuisine.description}</p>

                            <div style={{ background: '#fff7ed', padding: '0.5rem', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.85rem', color: '#c2410c' }}>
                                <strong>Dishes:</strong> {cuisine.dishes}
                            </div>

                            <button
                                onClick={() => handleInquiry(cuisine.title)}
                                style={{
                                    marginTop: 'auto',
                                    width: '100%',
                                    padding: '0.75rem',
                                    background: '#ea580c',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontWeight: '600',
                                    cursor: 'pointer'
                                }}
                            >
                                Select Cuisine
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CuisineSelection;
