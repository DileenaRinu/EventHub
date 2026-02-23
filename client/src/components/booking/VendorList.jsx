import React, { useState } from 'react';
import { useNotification } from '../../context/NotificationContext';
import { vendorData } from '../../data/vendorData';

const VendorList = ({ category, onBack }) => {
    const { notify } = useNotification();
    const vendors = vendorData[category];

    const handleInquiry = (vendorName) => {
        notify(`Inquiry sent for ${vendorName}! \n\nWe will get back to you with availability.`, "success");
    };

    return (
        <div className="vendor-list">
            <button onClick={onBack} style={{ background: 'transparent', border: 'none', color: '#6b7280', cursor: 'pointer', marginBottom: '1.5rem', fontSize: '1rem' }}>← Back to Categories</button>

            <h2 style={{ textTransform: 'capitalize', marginBottom: '2rem', textAlign: 'center' }}>{category} Options</h2>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '2rem'
            }}>
                {vendors.map(vendor => (
                    <div key={vendor.id} style={{
                        background: 'white',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                        display: 'flex',
                        flexDirection: 'column'
                    }}>
                        <div style={{ height: '220px', overflow: 'hidden' }}>
                            <img src={vendor.image} alt={vendor.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                <h3 style={{ fontSize: '1.25rem', color: '#111827', margin: 0 }}>{vendor.name}</h3>
                                <span style={{ background: '#eef2ff', color: '#4f46e5', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', fontWeight: '600' }}>
                                    ₹{vendor.price.toLocaleString()}
                                </span>
                            </div>

                            <p style={{ color: '#4b5563', marginBottom: '1.5rem', flex: 1 }}>{vendor.description}</p>

                            <button
                                onClick={() => handleInquiry(vendor.name)}
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    background: '#111827',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    transition: 'background 0.2s'
                                }}
                                onMouseEnter={(e) => e.target.style.background = '#374151'}
                                onMouseLeave={(e) => e.target.style.background = '#111827'}
                            >
                                Send Inquiry
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default VendorList;
