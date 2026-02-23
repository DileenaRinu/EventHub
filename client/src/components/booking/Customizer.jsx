import React, { useState, useEffect } from 'react';
import { vendorData } from '../../data/vendorData';

const Customizer = ({ pkg, onBack, onConfirmBooking }) => {
    // State to track selected vendors for each service category
    // Initialize with null or default?? 
    // Let's initialize with the user explicitly choosing.
    const [selections, setSelections] = useState({});

    // Services available to filter from vendorData
    // We only show customization for services that are RELEVANT to the package or ALL?
    // Let's show all valid categories in vendorData
    const categories = Object.keys(vendorData);
    const [currentStep, setCurrentStep] = useState(0);

    const handleSelect = (category, vendor) => {
        setSelections({ ...selections, [category]: vendor });
    };

    const calculateTotal = () => {
        let total = 0; // Start at 0, building a custom package
        // OR start at basePrice? No, customizing usually means rebuilding the cost.
        // Let's assume customization replaces the "Standard Package" components.
        // So we sum up the selected vendors.

        Object.values(selections).forEach(vendor => {
            if (vendor) total += vendor.price;
        });

        // Add base platform fee or management fee if needed? 
        // Let's keep it simple: Sum of vendors.
        return total === 0 ? pkg.basePrice : total; // Fallback to base if nothing selected? No, that's confusing.
        // Better: Customization builds from scratch or modifies base. 
        // User request: "While cutomize option is choosen it should give give again the the different services and their options"
        // So it's a builder.
        return total;
    };

    const currentTotal = Object.keys(selections).length > 0 ? calculateTotal() : 0;

    return (
        <div className="customizer" style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <button onClick={onBack} style={{ background: 'transparent', border: 'none', color: '#6b7280', cursor: 'pointer', marginBottom: '1rem' }}>← Cancel Customization</button>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                <div className="selection-area">
                    <h2 style={{ marginBottom: '1.5rem' }}>Customize Your {pkg.title}</h2>

                    {categories.map((category) => (
                        <div key={category} style={{ marginBottom: '2rem', padding: '1.5rem', background: 'white', borderRadius: '12px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                            <h3 style={{ textTransform: 'capitalize', marginBottom: '1rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>
                                {category} Options
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                                {vendorData[category].map(vendor => (
                                    <div
                                        key={vendor.id}
                                        onClick={() => handleSelect(category, vendor)}
                                        style={{
                                            border: selections[category]?.id === vendor.id ? '2px solid #4f46e5' : '1px solid #e5e7eb',
                                            borderRadius: '8px',
                                            overflow: 'hidden',
                                            cursor: 'pointer',
                                            position: 'relative'
                                        }}
                                    >
                                        <div style={{ height: '120px', background: '#f3f4f6' }}>
                                            <img src={vendor.image} alt={vendor.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        </div>
                                        <div style={{ padding: '0.75rem' }}>
                                            <h4 style={{ fontSize: '0.9rem', marginBottom: '0.25rem' }}>{vendor.name}</h4>
                                            <p style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: '0.5rem' }}>{vendor.description}</p>
                                            <span style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#1f2937' }}>₹{vendor.price.toLocaleString()}</span>
                                        </div>
                                        {selections[category]?.id === vendor.id && (
                                            <div style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', background: '#4f46e5', color: 'white', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>✓</div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="summary-area" style={{ position: 'sticky', top: '2rem', height: 'fit-content' }}>
                    <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Package Summary</h3>

                        <div style={{ marginBottom: '1.5rem' }}>
                            {Object.keys(selections).length === 0 && <p style={{ color: '#9ca3af', fontStyle: 'italic' }}>Select options to see summary...</p>}
                            {Object.entries(selections).map(([cat, vendor]) => (
                                <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                                    <span style={{ textTransform: 'capitalize', color: '#6b7280' }}>{cat}:</span>
                                    <span>₹{vendor.price.toLocaleString()}</span>
                                </div>
                            ))}
                        </div>

                        <div style={{ borderTop: '2px solid #f3f4f6', paddingTop: '1rem', marginTop: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <span style={{ fontWeight: 'bold' }}>Estimated Total:</span>
                                <span style={{ fontSize: '1.5rem', color: '#4f46e5', fontWeight: '800' }}>₹{currentTotal.toLocaleString()}</span>
                            </div>

                            <button
                                onClick={() => onConfirmBooking(selections, currentTotal)}
                                disabled={Object.keys(selections).length === 0}
                                style={{
                                    width: '100%',
                                    padding: '1rem',
                                    background: Object.keys(selections).length > 0 ? '#4f46e5' : '#d1d5db',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontWeight: '600',
                                    cursor: Object.keys(selections).length > 0 ? 'pointer' : 'not-allowed'
                                }}
                            >
                                Book Custom Package
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Customizer;
