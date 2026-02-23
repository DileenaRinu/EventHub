import React from 'react';

const PackageDetails = ({ pkg, onBack, onCustomize, onBook }) => {
    return (
        <div className="package-details" style={{ maxWidth: '800px', margin: '0 auto', background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
            <button onClick={onBack} style={{ background: 'transparent', border: 'none', color: '#6b7280', cursor: 'pointer', marginBottom: '1rem' }}>← Back to Events</button>

            <div style={{ display: 'flex', gap: '2rem', flexDirection: 'column' }}>
                <img src={pkg.image} alt={pkg.title} style={{ width: '100%', height: '300px', objectFit: 'cover', borderRadius: '8px' }} />

                <div>
                    <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: '#111827' }}>{pkg.title}</h2>
                    <p style={{ fontSize: '1.1rem', color: '#4b5563', marginBottom: '2rem' }}>{pkg.description}</p>

                    <h3 style={{ marginBottom: '1rem' }}>What's Included:</h3>
                    <ul style={{ listStyle: 'none', padding: 0, marginBottom: '2rem' }}>
                        {pkg.includedServices.map((service, idx) => (
                            <li key={idx} style={{ padding: '0.75rem', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ textTransform: 'capitalize', fontWeight: '500' }}>{service.serviceId}</span>
                                <span style={{ color: '#6b7280' }}>{service.name}</span>
                            </li>
                        ))}
                    </ul>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f9fafb', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem' }}>
                        <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Total Package Rate:</span>
                        <span style={{ fontSize: '1.5rem', color: '#4f46e5', fontWeight: '800' }}>₹{pkg.basePrice.toLocaleString()}</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <button onClick={onCustomize} style={{
                            padding: '1rem',
                            background: 'white',
                            border: '2px solid #4f46e5',
                            color: '#4f46e5',
                            borderRadius: '8px',
                            fontWeight: '600',
                            cursor: 'pointer'
                        }}>
                            Customize Package
                        </button>
                        <button onClick={onBook} style={{
                            padding: '1rem',
                            background: '#4f46e5',
                            border: 'none',
                            color: 'white',
                            borderRadius: '8px',
                            fontWeight: '600',
                            cursor: 'pointer'
                        }}>
                            Book Standard Package
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PackageDetails;
