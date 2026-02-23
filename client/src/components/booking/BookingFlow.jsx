import React, { useState } from 'react';
import API_URL from '../../config';
import ServiceSelection from './ServiceSelection';
import Customizer from './Customizer';
import { useNotification } from '../../context/NotificationContext';
import ServiceCustomizer from './ServiceCustomizer';
import './BookingFlow.css';

const BookingFlow = ({ event, onBack, itemToEdit, onAddToCart }) => {
    // Mode: 'packages' (Removed) | 'customize' | 'service-detail'
    const [mode, setMode] = useState('customize');
    const [selectedService, setSelectedService] = useState(null);
    const user = (() => {
        try {
            return JSON.parse(sessionStorage.getItem('user') || '{}');
        } catch {
            return {};
        }
    })();
    const cartKey = `cart_${user.id}_${event.id}`;

    // Initialize cart from localStorage
    const [cart, setCart] = useState(() => {
        const saved = localStorage.getItem(cartKey);
        return saved ? JSON.parse(saved) : [];
    });

    const [services, setServices] = useState([]);

    // Fetch Services on mount (Packages removed)
    React.useEffect(() => {
        const fetchData = async () => {
            try {
                const servicesRes = await fetch(`${API_URL}/api/services`);
                if (servicesRes.ok) setServices(await servicesRes.json());
            } catch (err) {
                console.error("Failed to fetch data:", err);
                notify("Failed to load resources.", "error");
            }
        };
        fetchData();
    }, []);

    // Handle Edit Mode
    React.useEffect(() => {
        if (itemToEdit && services.length > 0) {
            const service = services.find(s => s.title === itemToEdit.service);
            if (service) {
                setSelectedService(service);
                setMode('service-detail');
            }
        }
    }, [itemToEdit, services]);

    const [step, setStep] = useState('services'); // 'event-category' (removed), 'services', 'customize'
    const { notify } = useNotification();

    const handleServiceClick = (service) => {
        setSelectedService(service);
        setMode('service-detail');
    };

    const handleAddToCart = (item) => {
        if (onAddToCart) {
            onAddToCart(item);
            // Parent handles navigation
        } else {
            const cartKey = `cart_${user.id}_${event.id}`;
            const currentCart = JSON.parse(localStorage.getItem(cartKey) || '[]');
            currentCart.push(item);
            localStorage.setItem(cartKey, JSON.stringify(currentCart));
            notify(`${item.service} added to cart!`, "success"); // Temporary feedback
            setStep('services'); // Go back to service list
            setMode('customize'); // Go back to customize
        }
    };

    const cardStyle = {
        background: 'white',
        borderRadius: '16px',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        padding: '2rem',
        textAlign: 'center',
        cursor: 'pointer',
        transition: 'transform 0.2s, box-shadow 0.2s',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        minWidth: '280px',
        border: '1px solid #f3f4f6'
    };

    const headerStyle = {
        height: '250px',
        width: '100%',
        borderRadius: '16px',
        overflow: 'hidden',
        position: 'relative',
        marginBottom: '2rem',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        background: `url(${event.image})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        flex: '1',
        border: '1px solid #e5e7eb'
    };

    return (
        <div className="booking-flow">
            <button onClick={mode === 'customize' ? onBack : () => setMode('customize')}
                style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#6b7280',
                    cursor: 'pointer',
                    marginBottom: '1.5rem',
                    fontSize: '1rem',
                    display: 'flex', alignItems: 'center', gap: '0.5rem'
                }}>
                <span>←</span> Back
            </button>

            <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>
                {mode === 'customize' && "Customize Your Event"}
                {mode === 'service-detail' && `Customize ${selectedService?.title}`}
            </h2>

            {mode === 'customize' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem' }}>
                    {services.map(service => (
                        <div key={service.id} className="service-card-dashboard"
                            style={{ ...cardStyle, height: 'auto', padding: '0', minWidth: 'auto' }}
                            onClick={() => handleServiceClick(service)}>
                            <div style={{ height: '180px', overflow: 'hidden' }}>
                                <img src={service.image} alt={service.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                            <div style={{ padding: '1.5rem', textAlign: 'center' }}>
                                <h3 style={{ margin: '0 0 0.5rem 0' }}>{service.title}</h3>
                                <p style={{ fontSize: '0.9rem', color: '#666', margin: 0 }}>{service.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {mode === 'service-detail' && selectedService && (
                <ServiceCustomizer
                    service={selectedService}
                    eventType={event.title}
                    onAddToCart={handleAddToCart}
                    initialData={itemToEdit}
                />
            )}
        </div>
    );
};

export default BookingFlow;
