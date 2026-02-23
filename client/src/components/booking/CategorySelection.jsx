import React from 'react';
import { vendorData } from '../../data/vendorData';

// Map categories to an icon or image representation
// Ideally this comes from a data file, but for now we'll derive it.
const categoryImages = {
    venue: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=2098&auto=format&fit=crop',
    catering: 'https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=2070&auto=format&fit=crop',
    photography: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=2000&auto=format&fit=crop',
    decoration: 'https://images.unsplash.com/photo-1519225421980-715cb0202128?q=80&w=2070&auto=format&fit=crop',
    emcee: 'https://images.unsplash.com/photo-1475721027760-f70946ac61be?q=80&w=2070&auto=format&fit=crop',
    cake: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=1989&auto=format&fit=crop'
};

const CategorySelection = ({ onSelectCategory }) => {
    const categories = Object.keys(vendorData);

    return (
        <div className="category-selection">
            <h3 style={{ marginBottom: '2rem', textAlign: 'center' }}>Browse by Category</h3>
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                gap: '2rem'
            }}>
                {categories.map(cat => (
                    <div key={cat} className="category-card" style={{
                        background: 'white',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                        cursor: 'pointer',
                        transition: 'transform 0.2s'
                    }}
                        onClick={() => onSelectCategory(cat)}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    >
                        <div style={{ height: '180px', overflow: 'hidden' }}>
                            <img
                                src={categoryImages[cat] || 'https://via.placeholder.com/300'}
                                alt={cat}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                        </div>
                        <div style={{ padding: '1.5rem', textAlign: 'center' }}>
                            <h3 style={{ textTransform: 'capitalize', margin: 0, color: '#1f2937' }}>{cat}</h3>
                            <p style={{ color: '#6b7280', marginTop: '0.5rem', fontSize: '0.9rem' }}>
                                {vendorData[cat].length} Options Available
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CategorySelection;
