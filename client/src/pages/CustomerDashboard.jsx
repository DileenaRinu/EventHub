import { useState, useEffect } from 'react';
import API_URL from '../config';
import { useLocation } from 'react-router-dom';
import './Dashboard.css';
import { eventPackages } from '../data/eventPackages';
import { servicesData } from '../data/servicesData';
import BookingFlow from '../components/booking/BookingFlow';
import { useNotification } from '../context/NotificationContext';
import { getDisplayableCustomization } from '../utils/formatters';

const CustomerDashboard = () => {
    const user = (() => {
        try {
            return JSON.parse(sessionStorage.getItem('user') || '{}');
        } catch {
            return {};
        }
    })();
    const [view, setView] = useState('dashboard'); // 'dashboard', 'booking-flow', 'cart-summary'
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [cartItems, setCartItems] = useState([]);
    const [events, setEvents] = useState([]);

    // Booking Details State
    const [eventDate, setEventDate] = useState('');
    const [venue, setVenue] = useState('');
    const [customerNotes, setCustomerNotes] = useState('');
    const [itemToEditIndex, setItemToEditIndex] = useState(null);
    const [viewingBooking, setViewingBooking] = useState(null);
    const [showReviewModal, setShowReviewModal] = useState(null);
    const [reviewBooking, setReviewBooking] = useState(null);
    const [negotiationNote, setNegotiationNote] = useState('');
    const [isConfirming, setIsConfirming] = useState(false);

    // Prevent body scroll when any modal is open
    useEffect(() => {
        if (reviewBooking || showReviewModal || viewingBooking) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [reviewBooking, showReviewModal, viewingBooking]);
    const [editingBookingId, setEditingBookingId] = useState(null); // Moved down

    const { notify } = useNotification();

    const location = useLocation();

    // Fetch Events on Mount
    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const res = await fetch(`${API_URL}/api/events`);
                if (res.ok) {
                    const data = await res.json();
                    setEvents(data);
                }
            } catch (err) {
                console.error("Failed to fetch events:", err);
            }
        };
        fetchEvents();
    }, []);

    // Check for Drafts (Local Storage Carts + Backend Persisted Drafts)
    const [drafts, setDrafts] = useState([]);
    useEffect(() => {
        if (user.id && events.length > 0) {
            const foundDrafts = [];

            // 1. Add Backend Persisted Drafts
            bookings.filter(b => b.status === 'Draft').forEach(b => {
                const eventPkg = pkgByTitle(b.eventTitle);
                foundDrafts.push({
                    id: b._id,
                    event: {
                        id: eventPkg?._id || b._id,
                        title: b.eventTitle,
                        image: eventPkg?.image || '/images/default.jpg',
                        description: eventPkg?.description || ''
                    },
                    itemCount: b.cart.length,
                    totalEst: b.totalAmount,
                    isPersisted: true,
                    fullBooking: b
                });
            });

            // 2. Add Local Storage Drafts (if not already represented by a backend draft for the same event)
            events.forEach(event => {
                const cartKey = `cart_${user.id}_${event.id}`;
                const saved = localStorage.getItem(cartKey);
                if (saved) {
                    try {
                        const items = JSON.parse(saved);
                        if (Array.isArray(items) && items.length > 0) {
                            // Only add if no backend draft exists for this specific event title
                            if (!foundDrafts.some(d => d.event.title === event.title)) {
                                foundDrafts.push({
                                    event,
                                    itemCount: items.length,
                                    totalEst: items.reduce((sum, i) => sum + (i.price || 0), 0),
                                    isPersisted: false
                                });
                            }
                        }
                    } catch (e) { }
                }
            });
            setDrafts(foundDrafts);
        }
    }, [user.id, events, bookings]);

    // Handle Incoming Package Selection
    useEffect(() => {
        if (location.state?.selectedPackage && user.id) {
            const pkg = location.state.selectedPackage;

            // Create a pseudo-event for the package
            const packageEvent = {
                id: pkg._id,
                title: pkg.title,
                image: pkg.image,
                description: pkg.description,
                isPackage: true
            };

            // Create a cart item for the package
            // We treat the whole package as one item for simplicity
            const cartKey = `cart_${user.id}_${packageEvent.id}`;
            const packageItem = {
                service: pkg.title,
                price: pkg.price,
                customization: {
                    "Included Services": pkg.services
                },
                details: {
                    "Base Price": `₹${pkg.price.toLocaleString()} `
                }
            };

            setSelectedEvent(packageEvent);
            setCartItems([packageItem]);
            // Note: We don't save to localStorage immediately to avoid overwriting existing drafts unless confirmed, 
            // but for a smooth flow, we might want to. 
            // Let's set it in state, and if they confirm, it goes to backend.

            setView('cart-summary');

            // Clear state to avoid re-triggering (optional, React Router state persists on refresh usually)
            window.history.replaceState({}, document.title);
        }
    }, [location.state, user.id]);
    const fetchBookings = async () => {
        if (!user.id) return;
        try {
            const token = sessionStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/bookings/user/${user.id}`, {
                headers: { 'x-auth-token': token }
            });
            if (res.ok) setBookings(await res.json());
        } catch (err) {
            console.error("Failed to fetch bookings:", err);
        }
    };

    useEffect(() => {
        if (user.id) {
            fetchBookings();
            const interval = setInterval(fetchBookings, 30000);
            return () => clearInterval(interval);
        }
    }, [user.id, view]);

    const [reviewData, setReviewData] = useState({ rating: 0, feedback: '' });

    const submitReview = async () => {
        if (!showReviewModal || reviewData.rating === 0) return;
        try {
            const token = sessionStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/bookings/${showReviewModal._id}/review`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify(reviewData)
            });

            if (res.ok) {
                notify("Review submitted successfully!", "success");
                setShowReviewModal(null);
                setReviewData({ rating: 0, feedback: '' });
                fetchBookings(); // Refresh list to show "Reviewed" status
            } else {
                const data = await res.json();
                notify(data.msg || "Failed to submit review", "error");
            }
        } catch (err) {
            console.error(err);
            notify("Error submitting review", "error");
        }
    };

    const pkgByTitle = (title) => {
        return events.find(e => e.title === title) || eventPackages.find(p => p.title === title);
    };

    // Load cart for selected event when entering booking flow or viewing cart
    const loadCart = (event) => {
        if (!event) return;
        const cartKey = `cart_${user.id}_${event.id}`;
        const saved = localStorage.getItem(cartKey);
        if (saved) {
            setCartItems(JSON.parse(saved));
        } else {
            setCartItems([]);
        }
        setEditingBookingId(null); // Reset when starting a fresh/draft flow
    };

    const handleEditBooking = (booking) => {
        // Load booking data into state
        const eventPkg = pkgByTitle(booking.eventTitle);
        setSelectedEvent({
            id: eventPkg?.id || booking.eventTitle.toLowerCase().replace(/\s+/g, ''), // Fallback ID
            title: eventPkg?.title || booking.eventTitle,
            image: eventPkg?.image || '/images/default.jpg',
            description: eventPkg?.description || ''
        });
        setCartItems(booking.cart);
        setEventDate(booking.date ? booking.date.split('T')[0] : '');
        setVenue(booking.venue || '');
        setCustomerNotes(booking.customerNotes || '');
        setEditingBookingId(booking._id);
        setView('cart-summary');
    };

    const handleEventSelect = (event) => {
        setSelectedEvent(event);
        loadCart(event);
        setView('booking-flow');
    };

    const handleViewCart = () => {
        if (selectedEvent) {
            loadCart(selectedEvent);
            setView('cart-summary');
        } else {
            notify("Please select an event to view its cart.", "info");
        }
    };

    const handleBack = () => {
        if (view === 'booking-flow') {
            setView('dashboard'); // Or 'cart-summary' if we were editing?
            // If we were editing, going back should probably cancel edit and go to cart?
            if (itemToEditIndex !== null) setView('cart-summary');
            else setView('dashboard');

            setItemToEditIndex(null);
            if (view === 'dashboard') setSelectedEvent(null);
        } else {
            setView('dashboard');
            setSelectedEvent(null);
        }
    };

    // Callback from BookingFlow
    const handleAddToCartFromFlow = (newItem) => {
        let newCart = [...cartItems];
        if (itemToEditIndex !== null) {
            // Updated existing item
            newCart[itemToEditIndex] = newItem;
            notify("Service updated in cart!", "success");
        } else {
            // New item
            newCart.push(newItem);
            notify("Service added to cart!", "success");
        }
        setCartItems(newCart);
        localStorage.setItem(`cart_${user.id}_${selectedEvent.id}`, JSON.stringify(newCart));
        setItemToEditIndex(null);
        setView('cart-summary');
    };

    const initiateEdit = (index) => {
        setItemToEditIndex(index);
        setView('booking-flow');
    };

    // Save draft to localStorage (does NOT submit to backend)
    const handleSaveAsDraft = () => {
        if (!selectedEvent || cartItems.length === 0) {
            notify('Add at least one service before saving a draft.', 'info');
            return;
        }
        const cartKey = `cart_${user.id}_${selectedEvent.id}`;
        localStorage.setItem(cartKey, JSON.stringify(cartItems));
        notify('Draft saved! You can resume it anytime from your dashboard.', 'success');
        setView('dashboard');
    };

    const confirmBooking = async () => {
        if (!selectedEvent || cartItems.length === 0) return;

        if (!eventDate || !venue) {
            notify("Please select a valid Date and Venue for your event.", "error");
            return;
        }

        try {
            const storedToken = sessionStorage.getItem('token');
            const url = editingBookingId
                ? `${API_URL}/api/bookings/${editingBookingId}/details`
                : `${API_URL}/api/bookings`;
            const method = editingBookingId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': storedToken
                },
                body: JSON.stringify({
                    eventTitle: selectedEvent.title,
                    cart: cartItems,
                    date: eventDate,
                    venue: venue,
                    customerNotes: customerNotes,
                    status: 'BOOKED' // Explicitly promote from Draft if needed
                })
            });

            if (res.ok) {
                notify(editingBookingId ? "Booking Updated!" : "Booking Confirmed!", "success");
                // Clear cart (only for the specific event if not editing)
                if (!editingBookingId) {
                    localStorage.removeItem(`cart_${user.id}_${selectedEvent.id}`);
                }
                setEditingBookingId(null);
                setCartItems([]);
                setEventDate('');
                setVenue('');
                setCustomerNotes('');
                setView('dashboard');
                // Refresh bookings
                window.location.reload();
            } else {
                if (res.status === 401) {
                    notify("Session expired. Please log in again.", "error");
                    setTimeout(() => {
                        localStorage.removeItem('token');
                        localStorage.removeItem('user');
                        window.location.href = '/login';
                    }, 2000);
                    return;
                }
                const errorData = await res.json().catch(() => ({}));
                notify(errorData.error || errorData.message || errorData.msg || "Failed to confirm booking.", "error");
            }
        } catch (err) {
            console.error(err);
            notify("Error confirming booking. Check connection.", "error");
        }
    };


    const handleApproveQuote = async (bookingId) => {
        try {
            const token = sessionStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/bookings/${bookingId}/details`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                body: JSON.stringify({ status: 'PRICE_CONFIRMED' })
            });
            if (res.ok) {
                notify("Quote Accepted! You can still request one final edit if needed.", "success");
                setReviewBooking(null);
                fetchBookings();
            }
        } catch (err) {
            console.error(err);
            notify("Error approving quote.", "error");
        }
    };

    const handleRequestChanges = async (bookingId) => {
        if (!negotiationNote.trim()) {
            notify("Please enter a message describing the changes.", "error");
            return;
        }

        try {
            const token = sessionStorage.getItem('token');

            const res = await fetch(`${API_URL}/api/bookings/${bookingId}/details`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                body: JSON.stringify({
                    customerNotes: negotiationNote,
                })
            });

            if (res.ok) {
                notify("Changes Requested. The team will get back to you.", "success");
                setReviewBooking(null);
                setNegotiationNote('');
                fetchBookings();
            } else {
                const data = await res.json();
                notify(data.msg || "Error requesting changes.", "error");
            }
        } catch (err) {
            console.error(err);
            notify("Error requesting changes.", "error");
        }
    };

    const handleRequestEdit = async (bookingId) => {
        if (!negotiationNote.trim()) {
            notify("Please enter a note explaining why you need to edit your services.", "error");
            return;
        }
        try {
            const token = sessionStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/bookings/${bookingId}/details`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                body: JSON.stringify({
                    status: 'EDIT_REQUESTED',
                    customerNotes: negotiationNote
                })
            });
            if (res.ok) {
                notify("Edit Request Sent! Please wait for employee approval.", "success");
                setReviewBooking(null);
                setNegotiationNote('');
                fetchBookings();
            } else {
                const data = await res.json();
                notify(data.msg || "Error requesting edit.", "error");
            }
        } catch (err) {
            console.error(err);
            notify("Error requesting edit.", "error");
        }
    };

    const handleFinishBooking = async (bookingId) => {
        if (isConfirming) return;
        setIsConfirming(true);
        try {
            const token = sessionStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/bookings/${bookingId}/details`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                body: JSON.stringify({ status: 'CUSTOMER_CONFIRMED' })
            });
            if (res.ok) {
                notify('Booking confirmed! The team will finalize it shortly.', 'success');
                setReviewBooking(null);
                fetchBookings();
            } else {
                const data = await res.json();
                notify(data.msg || 'Error confirming booking.', 'error');
            }
        } catch (err) {
            console.error(err);
            notify('Error confirming booking.', 'error');
        } finally {
            setIsConfirming(false);
        }
    };

    return (
        <div className="dashboard-page">
            <div className="container dashboard-container">

                {view === 'dashboard' ? (
                    <>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <div>
                                <h2 className="dashboard-title">Welcome, {user.name}</h2>
                                <p className="section-subtitle">Manage your events and bookings.</p>
                            </div>
                        </div>

                        {/* Draft Bookings Section - More Prominent */}
                        {drafts.length > 0 && (
                            <div className="dashboard-card" style={{
                                marginBottom: '2.5rem',
                                border: '1px solid #e0e7ff',
                                background: 'linear-gradient(135deg, #f5f7ff 0%, #ffffff 100%)',
                                boxShadow: '0 10px 15px -3px rgba(79, 70, 229, 0.1)',
                                position: 'relative',
                                overflow: 'hidden'
                            }}>
                                <div style={{
                                    position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: '#4f46e5'
                                }}></div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                    <h3 style={{ fontSize: '1.4rem', margin: 0, color: '#1e1b4b', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <span style={{ fontSize: '1.6rem' }}>📝</span> In-Progress Bookings (Drafts)
                                    </h3>
                                    <span style={{ fontSize: '0.85rem', color: '#6366f1', fontWeight: '600', background: '#eef2ff', padding: '0.25rem 0.75rem', borderRadius: '99px' }}>
                                        {drafts.length} Draft{drafts.length > 1 ? 's' : ''} Found
                                    </span>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                                    {drafts.map((draft, idx) => (
                                        <div key={idx} style={{
                                            background: 'white',
                                            padding: '1.25rem',
                                            borderRadius: '12px',
                                            border: '1px solid #e2e8f0',
                                            transition: 'all 0.2s',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'space-between'
                                        }}
                                            onMouseEnter={e => e.currentTarget.style.borderColor = '#4f46e5'}
                                            onMouseLeave={e => e.currentTarget.style.borderColor = '#e2e8f0'}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1rem' }}>
                                                <div style={{ position: 'relative' }}>
                                                    <img src={draft.event.image} alt={draft.event.title} style={{ width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover' }} />
                                                    <div style={{ position: 'absolute', bottom: '-5px', right: '-5px', background: '#4f46e5', color: 'white', fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
                                                        {draft.itemCount}
                                                    </div>
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <h4 style={{ margin: 0, fontSize: '1.1rem', color: '#111827' }}>{draft.event.title}</h4>
                                                    <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>Resumes where you left off</span>
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                                                <div>
                                                    <span style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Est. Total</span>
                                                    <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#4f46e5' }}>₹{draft.totalEst.toLocaleString()}</span>
                                                </div>
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button
                                                        onClick={() => {
                                                            const confirmed = window.confirm("Are you sure you want to delete this draft?");
                                                            if (confirmed) {
                                                                if (draft.isPersisted) {
                                                                    // We should probably have a delete booking endpoint, but for now we can maybe just leave it
                                                                    // or implement one. Let's assume we'll just remove it from local for now if not persisted.
                                                                    notify("Please contact support to remove persisted drafts.", "info");
                                                                } else {
                                                                    localStorage.removeItem(`cart_${user.id}_${draft.event.id}`);
                                                                    window.location.reload();
                                                                }
                                                            }
                                                        }}
                                                        style={{ padding: '0.5rem', background: 'transparent', color: '#94a3b8', border: 'none', cursor: 'pointer', fontSize: '0.85rem' }}
                                                        title="Delete Draft"
                                                    >
                                                        🗑️
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            if (draft.isPersisted) {
                                                                handleEditBooking(draft.fullBooking);
                                                            } else {
                                                                loadCart(draft.event);
                                                                setSelectedEvent(draft.event);
                                                                setView('cart-summary');
                                                            }
                                                        }}
                                                        style={{
                                                            padding: '0.6rem 1.25rem',
                                                            background: '#4f46e5',
                                                            color: 'white',
                                                            border: 'none',
                                                            borderRadius: '8px',
                                                            cursor: 'pointer',
                                                            fontSize: '0.9rem',
                                                            fontWeight: '600',
                                                            boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.2)'
                                                        }}
                                                    >
                                                        {draft.isPersisted ? 'Resume Draft' : 'Review & Book'}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Negotiation Modal */}
                        {reviewBooking && (
                            <div style={{
                                position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                                background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center',
                                alignItems: 'flex-start', zIndex: 1000, overflowY: 'auto', padding: '2rem 0'
                            }}>
                                <div style={{
                                    background: 'white',
                                    borderRadius: '20px',
                                    maxWidth: '900px',
                                    width: '95%',
                                    margin: 'auto',
                                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                                    overflow: 'hidden'
                                }} className="animate-fade-in">
                                    {/* Banner Summary */}
                                    <div style={{
                                        background: 'linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)',
                                        padding: '2rem',
                                        color: 'white',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center'
                                    }}>
                                        <div>
                                            <div style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', opacity: 0.8, letterSpacing: '0.1em', marginBottom: '0.25rem' }}>Review Quote</div>
                                            <h2 style={{ margin: 0, fontSize: '1.75rem', fontWeight: '800' }}>{reviewBooking.eventTitle}</h2>
                                            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', fontSize: '0.9rem', opacity: 0.9 }}>
                                                <span>📅 {new Date(reviewBooking.date).toLocaleDateString()}</span>
                                                <span>📍 {reviewBooking.venue || 'TBD'}</span>
                                            </div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ padding: '0.4rem 0.8rem', background: 'rgba(255,255,255,0.2)', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '700' }}>
                                                STATUS: {reviewBooking.status.toUpperCase()}
                                            </div>
                                            {reviewBooking.employee && (
                                                <div style={{ marginTop: '0.75rem', fontSize: '0.85rem' }}>
                                                    Assigned: <span style={{ fontWeight: '700' }}>{reviewBooking.employee.name}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div style={{ padding: '2rem', display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 0.8fr)', gap: '2rem' }}>
                                        {/* Left Column: Negotiation History */}
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <div style={{ paddingBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#4f46e5' }}></div>
                                                <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Negotiation History</h4>
                                            </div>

                                            <div style={{
                                                background: '#f8fafc',
                                                borderRadius: '16px',
                                                border: '1px solid #e2e8f0',
                                                padding: '1.5rem',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '1.25rem',
                                                maxHeight: '400px',
                                                overflowY: 'auto'
                                            }}>
                                                {/* Initial Enquiry as System Bubble */}
                                                {reviewBooking.customerNotes && (
                                                    <div style={{ alignSelf: 'center', maxWidth: '85%', margin: '0.5rem 0' }}>
                                                        <div style={{ padding: '0.75rem 1rem', background: 'white', borderRadius: '15px', border: '1px solid #e5e7eb', fontSize: '0.85rem', color: '#64748b', textAlign: 'center', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                                                            <span style={{ fontWeight: 'bold', color: '#4f46e5', display: 'block', fontSize: '0.75rem', marginBottom: '0.15rem' }}>My Initial Enquiry</span>
                                                            {reviewBooking.customerNotes.split('[Change Req')[0]}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Chat Feed */}
                                                {reviewBooking.changeLog?.filter(log => log.author !== 'System').map((log, idx) => (
                                                    <div key={idx} style={{
                                                        alignSelf: log.author === 'Customer' ? 'flex-end' : (log.author === 'System' ? 'center' : 'flex-start'),
                                                        maxWidth: log.author === 'System' ? '70%' : '85%',
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        alignItems: log.author === 'Customer' ? 'flex-end' : (log.author === 'System' ? 'center' : 'flex-start')
                                                    }}>
                                                        <div style={{ fontSize: '0.65rem', fontWeight: '700', color: '#94a3b8', marginBottom: '0.2rem', padding: '0 0.5rem' }}>
                                                            {log.author === 'Customer' ? 'ME' : log.author.toUpperCase()} • {new Date(log.timestamp).toLocaleDateString()}
                                                        </div>
                                                        <div style={{
                                                            padding: '0.75rem 1rem',
                                                            background: log.author === 'Customer' ? '#4f46e5' : (log.author === 'System' ? '#f1f5f9' : '#10b981'),
                                                            color: log.author === 'Customer' ? 'white' : (log.author === 'System' ? '#64748b' : 'white'),
                                                            borderRadius: log.author === 'Customer' ? '16px 0 16px 16px' : (log.author === 'System' ? '12px' : '0 16px 16px 16px'),
                                                            fontSize: '0.9rem',
                                                            lineHeight: '1.4'
                                                        }}>
                                                            {log.message}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Action Input Area (Locked if already confirmed) */}
                                            <div style={{ marginTop: '1.5rem' }}>
                                                {['Approved', 'Completed', 'Cancelled', 'FINAL_APPROVED', 'CONFIRMED_BY_CUSTOMER'].includes(reviewBooking.status) ? (
                                                    <div style={{ padding: '1rem', background: '#f0fdf4', borderRadius: '12px', border: '1px solid #bbf7d0', color: '#166534', fontSize: '0.9rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                                        <span>🛡️</span> This booking is {reviewBooking.status === 'CONFIRMED_BY_CUSTOMER' ? 'confirmed' : reviewBooking.status.toLowerCase()} and cannot be modified.
                                                    </div>
                                                ) : reviewBooking.status === 'PRICE_CONFIRMED' ? (
                                                    <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '1.25rem' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                                            <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Request Service Edit</label>
                                                            <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#4f46e5' }}>1 edit allowed</span>
                                                        </div>
                                                        <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1rem' }}>
                                                            You have already confirmed the price. You can request <strong>one final edit</strong> to your services (quantity, items, or details).
                                                        </p>
                                                        {reviewBooking.editCount === 0 ? (
                                                            <>
                                                                <textarea
                                                                    value={negotiationNote}
                                                                    onChange={(e) => setNegotiationNote(e.target.value)}
                                                                    placeholder="Describe the changes you want to make..."
                                                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0', minHeight: '80px', fontSize: '0.95rem', outline: 'none', transition: 'all 0.2s', resize: 'none' }}
                                                                />
                                                                <button
                                                                    onClick={() => handleRequestEdit(reviewBooking._id)}
                                                                    disabled={!negotiationNote.trim()}
                                                                    style={{ marginTop: '1rem', width: '100%', padding: '0.75rem', background: negotiationNote.trim() ? '#7c3aed' : '#e5e7eb', color: 'white', border: 'none', borderRadius: '10px', cursor: negotiationNote.trim() ? 'pointer' : 'not-allowed', fontWeight: '700' }}
                                                                >
                                                                    Request One-Time Edit Approval
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <div style={{ padding: '1rem', background: '#fff7ed', borderRadius: '12px', border: '1px solid #fed7aa', color: '#9a3412', fontSize: '0.85rem' }}>
                                                                One-time edit has already been used for this booking.
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '1.25rem' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                                            <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Negotiate Quote</label>
                                                            <span style={{ fontSize: '0.75rem', fontWeight: '600', color: (reviewBooking.negotiationCount || 0) >= 3 ? '#ef4444' : '#4f46e5' }}>
                                                                Rounds: {reviewBooking.negotiationCount || 0}/3
                                                            </span>
                                                        </div>
                                                        <textarea
                                                            value={negotiationNote}
                                                            onChange={(e) => setNegotiationNote(e.target.value)}
                                                            placeholder="Request price adjustments or clarify requirements..."
                                                            style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0', minHeight: '80px', fontSize: '0.95rem', outline: 'none', transition: 'all 0.2s', resize: 'none' }}
                                                        />
                                                        <button
                                                            onClick={() => handleRequestChanges(reviewBooking._id)}
                                                            disabled={!negotiationNote.trim() || reviewBooking.status === 'EDIT_REQUESTED' || (reviewBooking.negotiationCount || 0) >= 3}
                                                            style={{
                                                                marginTop: '1rem', width: '100%', padding: '0.75rem',
                                                                background: (negotiationNote.trim() && reviewBooking.status !== 'EDIT_REQUESTED' && (reviewBooking.negotiationCount || 0) < 3) ? '#4f46e5' : '#e5e7eb',
                                                                color: 'white', border: 'none', borderRadius: '10px',
                                                                cursor: (negotiationNote.trim() && reviewBooking.status !== 'EDIT_REQUESTED' && (reviewBooking.negotiationCount || 0) < 3) ? 'pointer' : 'not-allowed',
                                                                fontWeight: '700'
                                                            }}
                                                        >
                                                            {(reviewBooking.negotiationCount || 0) >= 3 ? 'Negotiation Limit Reached' :
                                                                (reviewBooking.status === 'EDIT_REQUESTED' ? 'Edit Request Sent' : 'Send Message to Team')}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Right Column: Order Summary & Actions */}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                            <div style={{ background: '#f8fafc', borderRadius: '20px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                                                <h4 style={{ margin: '0 0 1rem', fontSize: '0.8rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Financial Summary</h4>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                                                        <span style={{ fontSize: '0.9rem', color: '#475569' }}>Total Quoted</span>
                                                        <span style={{ fontSize: '1.75rem', fontWeight: '800', color: '#1e293b' }}>₹{reviewBooking.totalAmount?.toLocaleString()}</span>
                                                    </div>
                                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontStyle: 'italic', marginBottom: '0.5rem' }}>* {reviewBooking.status === 'Quote Sent' ? 'Initial Price' : 'Updated Quote'}</div>
                                                </div>

                                                {reviewBooking.employeeNotes && (
                                                    <div style={{ marginTop: '1rem', padding: '1rem', background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
                                                        <div style={{ fontSize: '0.7rem', fontWeight: '700', color: '#4f46e5', textTransform: 'uppercase', marginBottom: '0.4rem' }}>Employee's Note</div>
                                                        <p style={{ margin: 0, fontSize: '0.85rem', color: '#334155', fontStyle: 'italic' }}>"{reviewBooking.employeeNotes}"</p>
                                                    </div>
                                                )}

                                                <button
                                                    onClick={() => !['Approved', 'Completed', 'Cancelled', 'PRICE_CONFIRMED', 'FINAL_APPROVED', 'CONFIRMED_BY_CUSTOMER'].includes(reviewBooking.status) && handleApproveQuote(reviewBooking._id)}
                                                    disabled={['Approved', 'Completed', 'Cancelled', 'PRICE_CONFIRMED', 'FINAL_APPROVED', 'CONFIRMED_BY_CUSTOMER'].includes(reviewBooking.status)}
                                                    style={{
                                                        marginTop: '1.5rem', width: '100%', padding: '1rem',
                                                        background: ['Approved', 'Completed', 'Cancelled', 'PRICE_CONFIRMED', 'FINAL_APPROVED', 'CONFIRMED_BY_CUSTOMER'].includes(reviewBooking.status) ? '#f1f5f9' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                                        color: ['Approved', 'Completed', 'Cancelled', 'PRICE_CONFIRMED', 'FINAL_APPROVED', 'CONFIRMED_BY_CUSTOMER'].includes(reviewBooking.status) ? '#94a3b8' : 'white',
                                                        border: 'none', borderRadius: '12px', cursor: ['Approved', 'Completed', 'Cancelled', 'PRICE_CONFIRMED', 'FINAL_APPROVED', 'CONFIRMED_BY_CUSTOMER'].includes(reviewBooking.status) ? 'default' : 'pointer',
                                                        fontWeight: '800', fontSize: '1rem',
                                                        boxShadow: ['Approved', 'Completed', 'Cancelled', 'PRICE_CONFIRMED', 'FINAL_APPROVED', 'CONFIRMED_BY_CUSTOMER'].includes(reviewBooking.status) ? 'none' : '0 4px 12px rgba(16, 185, 129, 0.3)'
                                                    }}
                                                >
                                                    {reviewBooking.status === 'CONFIRMED_BY_CUSTOMER' ? '✓ Booking Confirmed' :
                                                        reviewBooking.status === 'PRICE_CONFIRMED' ? '✓ Price Confirmed' :
                                                            ['Approved', 'Completed', 'Cancelled', 'FINAL_APPROVED'].includes(reviewBooking.status) ? '✓ Booking Finalized' :
                                                                'Accept & Confirm Quote'}
                                                </button>
                                            </div>

                                            <div style={{ flex: 1, background: 'white', borderRadius: '20px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                                                <div style={{ padding: '1rem 1.5rem', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                                    <h4 style={{ margin: 0, fontSize: '0.8rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Chosen Components</h4>
                                                </div>
                                                <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                                                    {reviewBooking.cart?.map((item, idx) => (
                                                        <div key={idx} style={{ padding: '1rem 1.5rem', borderBottom: idx === reviewBooking.cart.length - 1 ? 'none' : '1px solid #f1f5f9' }}>
                                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                <span style={{ fontWeight: '700', color: '#334155', fontSize: '0.9rem' }}>{item.service}</span>
                                                                {item.price > 0 && <span style={{ fontWeight: '600', color: '#10b981', fontSize: '0.85rem' }}>₹{item.price.toLocaleString()}</span>}
                                                            </div>
                                                            {item.customization && (
                                                                <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                                                    {getDisplayableCustomization(item.customization).map(({ label, value }, kIdx) => (
                                                                        <div key={kIdx} style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', justifyContent: 'space-between' }}>
                                                                            <span style={{ fontWeight: '600' }}>{label}:</span>
                                                                            <span style={{ textAlign: 'right', flex: 1, marginLeft: '1rem' }}>{value}</span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            <button onClick={() => setReviewBooking(null)} style={{ padding: '0.75rem', background: 'transparent', border: '1px solid #e2e8f0', borderRadius: '12px', color: '#64748b', fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s' }} onMouseOver={e => e.currentTarget.style.background = '#f8fafc'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                                                Close Preview
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}


                        {/* Leave Review Modal */}
                        {showReviewModal && (
                            <div style={{
                                position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                                background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center',
                                alignItems: 'flex-start', zIndex: 1000, overflowY: 'auto', padding: '2rem 0'
                            }}>
                                <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', maxWidth: '500px', width: '90%', margin: 'auto' }}>
                                    <h3>Rate Your Experience</h3>
                                    <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>How was your event: <strong>{showReviewModal.eventTitle}</strong>?</p>

                                    <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
                                        <div style={{ fontSize: '2rem', cursor: 'pointer' }}>
                                            {[1, 2, 3, 4, 5].map(star => (
                                                <span
                                                    key={star}
                                                    onClick={() => setReviewData({ ...reviewData, rating: star })}
                                                    style={{ color: star <= reviewData.rating ? '#fbbf24' : '#e5e7eb', transition: 'color 0.2s' }}
                                                >
                                                    ★
                                                </span>
                                            ))}
                                        </div>
                                        <div style={{ marginTop: '0.5rem', color: '#4b5563', fontSize: '0.9rem' }}>
                                            {reviewData.rating === 5 ? 'Excellent!' : reviewData.rating === 4 ? 'Very Good' : reviewData.rating === 3 ? 'Good' : reviewData.rating === 2 ? 'Fair' : 'Poor'}
                                        </div>
                                    </div>

                                    <div style={{ marginBottom: '1.5rem' }}>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Your Feedback</label>
                                        <textarea
                                            value={reviewData.feedback}
                                            onChange={e => setReviewData({ ...reviewData, feedback: e.target.value })}
                                            placeholder="Tell us what you liked or how we can improve..."
                                            style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid #d1d5db', minHeight: '100px' }}
                                        />
                                    </div>

                                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                        <button onClick={() => setShowReviewModal(null)} style={{ padding: '0.5rem 1rem', border: '1px solid #ddd', background: 'white', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                                        <button
                                            onClick={submitReview}
                                            disabled={reviewData.rating === 0}
                                            style={{
                                                padding: '0.5rem 1.5rem',
                                                background: reviewData.rating > 0 ? '#ea580c' : '#fdba74',
                                                color: 'white', border: 'none', borderRadius: '4px',
                                                cursor: reviewData.rating > 0 ? 'pointer' : 'not-allowed'
                                            }}
                                        >
                                            Submit Review
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}


                        {/* Full Booking Details Modal */}
                        {viewingBooking && (
                            <div style={{
                                position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                                background: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center',
                                alignItems: 'flex-start', zIndex: 1000, backdropFilter: 'blur(4px)',
                                overflowY: 'auto', padding: '2rem 0'
                            }}>
                                <div style={{
                                    background: 'white', padding: '2.5rem', borderRadius: '16px',
                                    maxWidth: '700px', width: '90%', maxHeight: 'none', margin: 'auto',
                                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                        <h3 style={{ margin: 0, fontSize: '1.5rem', color: '#111827' }}>Booking Details: {viewingBooking.eventTitle}</h3>
                                        <span className={`status ${viewingBooking.status.replace(' ', '-').toLowerCase()}`}
                                            style={{
                                                background: viewingBooking.status === 'Approved' ? '#dcfce7' : '#f3f4f6',
                                                color: viewingBooking.status === 'Approved' ? '#166534' : '#374151',
                                                padding: '0.4rem 1rem', borderRadius: '99px', fontSize: '0.85rem', fontWeight: '700'
                                            }}>
                                            {viewingBooking.status}
                                        </span>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem', padding: '1.25rem', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                        <div>
                                            <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }}>Event Date</label>
                                            <p style={{ margin: '0.25rem 0 0', fontSize: '1.1rem', color: '#1e293b' }}>📅 {new Date(viewingBooking.date).toLocaleDateString()}</p>
                                        </div>
                                        <div>
                                            <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }}>Venue</label>
                                            <p style={{ margin: '0.25rem 0 0', fontSize: '1.1rem', color: '#1e293b' }}>📍 {viewingBooking.venue}</p>
                                        </div>
                                        {viewingBooking.totalAmount > 0 && (
                                            <div style={{ gridColumn: 'span 2', marginTop: '0.5rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
                                                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }}>Total Amount</label>
                                                <p style={{ margin: '0.25rem 0 0', fontSize: '1.5rem', color: '#4f46e5', fontWeight: '800' }}>₹{viewingBooking.totalAmount.toLocaleString()}</p>
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ marginBottom: '2rem' }}>
                                        <h4 style={{ fontSize: '1.1rem', color: '#374151', marginBottom: '1rem', borderBottom: '2px solid #f1f5f9', paddingBottom: '0.5rem' }}>Selected Services</h4>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                            {viewingBooking.cart?.map((item, idx) => (
                                                <div key={idx} style={{ padding: '1rem', background: '#ffffff', borderRadius: '8px', border: '1px solid #f1f5f9', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                        <strong style={{ color: '#111827' }}>{item.service}</strong>
                                                        {item.price > 0 && <span style={{ color: '#059669', fontWeight: '600' }}>₹{item.price.toLocaleString()}</span>}
                                                    </div>
                                                    <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                                                        {getDisplayableCustomization(item.customization).map(({ label, value }, kIdx) => (
                                                            <div key={kIdx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem', fontSize: '0.85rem' }}>
                                                                <span style={{ fontWeight: '600', color: '#64748b' }}>{label}:</span>
                                                                <span style={{ textAlign: 'right', flex: 1, marginLeft: '1rem', color: '#1e293b' }}>{value}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {viewingBooking.customerNotes && (
                                        <div style={{ marginBottom: '2rem' }}>
                                            <h4 style={{ fontSize: '1.1rem', color: '#374151', marginBottom: '0.5rem' }}>Your Notes</h4>
                                            <p style={{ margin: 0, padding: '1rem', background: '#fffbeb', color: '#92400e', borderRadius: '8px', border: '1px solid #fef3c7', fontSize: '0.95rem' }}>
                                                {viewingBooking.customerNotes}
                                            </p>
                                        </div>
                                    )}

                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                                        <button
                                            onClick={() => setViewingBooking(null)}
                                            style={{
                                                padding: '0.75rem 2rem', background: '#e2e8f0', color: '#475569',
                                                border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600'
                                            }}
                                        >
                                            Close
                                        </button>
                                        {(viewingBooking.status === 'Quote Sent' || viewingBooking.status === 'Awaiting Customer Approval') && (
                                            <button
                                                onClick={() => handleApproveQuote(viewingBooking._id)}
                                                style={{
                                                    padding: '0.75rem 2rem', background: '#059669', color: 'white',
                                                    border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600'
                                                }}
                                            >
                                                {viewingBooking.status === 'Awaiting Customer Approval' ? 'Approve Changes' : 'Approve Booking'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}


                        {/* ── My Bookings ── */}
                        <div style={{ marginBottom: '3rem' }}>
                            {/* Section Header */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
                                <div>
                                    <h3 style={{
                                        fontFamily: 'Playfair Display, serif',
                                        fontSize: '1.75rem', fontWeight: '700',
                                        color: '#0f172a', margin: 0, lineHeight: 1.2
                                    }}>My Bookings</h3>
                                    <div style={{ marginTop: '0.5rem', height: '2px', width: '40px', background: '#c5a059' }} />
                                </div>
                                {bookings.length > 0 && (
                                    <span style={{
                                        fontFamily: 'Lato, sans-serif', fontSize: '0.82rem',
                                        color: '#64748b', fontWeight: '600',
                                        textTransform: 'uppercase', letterSpacing: '0.08em'
                                    }}>{bookings.length} booking{bookings.length !== 1 ? 's' : ''}</span>
                                )}
                            </div>

                            {bookings.length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {bookings.map(booking => {
                                        // Status config
                                        const statusConfig = {
                                            'BOOKED': { color: '#64748b', bg: '#f1f5f9', bar: '#94a3b8', progress: 15, label: 'Booking Received' },
                                            'AWAITING_CUSTOMER_APPROVAL': { color: '#c2410c', bg: '#fff7ed', bar: '#f97316', progress: 40, label: 'Awaiting Your Approval' },
                                            'PRICE_CONFIRMED': { color: '#1d4ed8', bg: '#eff6ff', bar: '#3b82f6', progress: 60, label: 'Price confirmed' },
                                            'EDIT_REQUESTED': { color: '#7c3aed', bg: '#f5f3ff', bar: '#7c3aed', progress: 65, label: 'Edit Request Pending' },
                                            'EDIT_ALLOWED': { color: '#9d174d', bg: '#fdf2f8', bar: '#db2777', progress: 70, label: 'Editing Allowed' },
                                            'PENDING_REVIEW_AFTER_EDIT': { color: '#0369a1', bg: '#f0f9ff', bar: '#0ea5e9', progress: 80, label: 'Changes Under Review' },
                                            'CONFIRMED_BY_CUSTOMER': { color: '#0d9488', bg: '#f0fdfa', bar: '#14b8a6', progress: 85, label: 'Confirmed by You' },
                                            'FINAL_APPROVED': { color: '#166534', bg: '#dcfce7', bar: '#22c55e', progress: 95, label: 'Finalized & Approved' },
                                            'Approved': { color: '#166534', bg: '#dcfce7', bar: '#22c55e', progress: 100, label: 'Approved' },
                                            'Completed': { color: '#065f46', bg: '#d1fae5', bar: '#10b981', progress: 100, label: 'Completed' },
                                            'Pending': { color: '#64748b', bg: '#f1f5f9', bar: '#94a3b8', progress: 10, label: 'Processing' },
                                        };
                                        const sc = statusConfig[booking.status] || statusConfig['Pending'];
                                        const displayStatus = sc.label;

                                        return (
                                            <div key={booking._id} style={{
                                                background: 'white',
                                                borderRadius: '12px',
                                                border: '1px solid #e2e8f0',
                                                overflow: 'hidden',
                                                boxShadow: '0 2px 8px rgba(15,23,42,0.06)',
                                                transition: 'transform 0.2s, box-shadow 0.2s',
                                            }}
                                                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(15,23,42,0.12)'; }}
                                                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(15,23,42,0.06)'; }}
                                            >
                                                {/* Progress Bar Strip */}
                                                <div style={{ height: '4px', background: '#f1f5f9', position: 'relative' }}>
                                                    <div style={{
                                                        height: '100%', width: `${sc.progress}%`,
                                                        background: `linear-gradient(90deg, ${sc.bar}, ${sc.bar}cc)`,
                                                        transition: 'width 0.6s ease',
                                                        borderRadius: '0 2px 2px 0'
                                                    }} />
                                                </div>

                                                <div style={{ padding: '1.25rem 1.5rem' }}>
                                                    {/* Top Row: Title + Status badge */}
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                                                        <div style={{ flex: 1, minWidth: 0 }}>
                                                            <h4 style={{
                                                                fontFamily: 'Playfair Display, serif',
                                                                fontSize: '1.15rem', fontWeight: '600',
                                                                color: '#0f172a', margin: '0 0 0.35rem',
                                                                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                                                            }}>{booking.eventTitle}</h4>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
                                                                <span style={{ fontFamily: 'Lato, sans-serif', fontSize: '0.85rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                                                    📅 {new Date(booking.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                                </span>
                                                                {booking.venue && (
                                                                    <span style={{ fontFamily: 'Lato, sans-serif', fontSize: '0.85rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                                                        📍 {booking.venue}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <span style={{
                                                            fontFamily: 'Lato, sans-serif', fontSize: '0.74rem',
                                                            fontWeight: '700', color: sc.color,
                                                            background: sc.bg, padding: '0.3rem 0.8rem',
                                                            borderRadius: '99px', whiteSpace: 'nowrap',
                                                            letterSpacing: '0.04em', textTransform: 'uppercase',
                                                            flexShrink: 0
                                                        }}>
                                                            {displayStatus}
                                                        </span>
                                                    </div>

                                                    {/* Divider */}
                                                    <div style={{ margin: '1rem 0', height: '1px', background: '#f1f5f9' }} />

                                                    {/* Bottom Row: Meta + Actions */}
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                                                        {/* Left meta */}
                                                        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                                                            <div>
                                                                <div style={{ fontFamily: 'Lato, sans-serif', fontSize: '0.7rem', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.15rem' }}>Services</div>
                                                                <div style={{ fontFamily: 'Lato, sans-serif', fontSize: '0.95rem', fontWeight: '700', color: '#0f172a' }}>{booking.cart?.length || 0}</div>
                                                            </div>
                                                            {(booking.status === 'Quote Sent' || booking.status === 'Approved' || booking.status === 'Completed') && booking.totalAmount > 0 && (
                                                                <div>
                                                                    <div style={{ fontFamily: 'Lato, sans-serif', fontSize: '0.7rem', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.15rem' }}>Total</div>
                                                                    <div style={{ fontFamily: 'Lato, sans-serif', fontSize: '1rem', fontWeight: '800', color: '#c5a059' }}>₹{booking.totalAmount.toLocaleString()}</div>
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* Right actions */}
                                                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                                            <button
                                                                onClick={() => setViewingBooking(booking)}
                                                                style={{
                                                                    padding: '0.5rem 1rem', background: '#f8fafc',
                                                                    color: '#475569', border: '1px solid #e2e8f0',
                                                                    borderRadius: '6px', cursor: 'pointer',
                                                                    fontSize: '0.82rem', fontFamily: 'Lato, sans-serif',
                                                                    fontWeight: '600', letterSpacing: '0.03em',
                                                                    transition: 'all 0.15s'
                                                                }}
                                                                onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
                                                                onMouseLeave={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
                                                            >Details</button>

                                                            {(booking.status === 'BOOKED' || booking.status === 'EDIT_ALLOWED' || booking.status === 'Draft' || booking.status === 'Pending') && (
                                                                <button
                                                                    onClick={() => handleEditBooking(booking)}
                                                                    style={{
                                                                        padding: '0.5rem 1rem', background: 'transparent',
                                                                        color: '#c5a059', border: '1px solid #c5a059',
                                                                        borderRadius: '6px', cursor: 'pointer',
                                                                        fontSize: '0.82rem', fontFamily: 'Lato, sans-serif',
                                                                        fontWeight: '600', letterSpacing: '0.03em',
                                                                        transition: 'all 0.15s'
                                                                    }}
                                                                    onMouseEnter={e => { e.currentTarget.style.background = '#c5a059'; e.currentTarget.style.color = 'white'; }}
                                                                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#c5a059'; }}
                                                                >{booking.status === 'EDIT_ALLOWED' ? 'Modify Booking' : 'Edit'}</button>
                                                            )}

                                                            {!booking.customerConfirmed && !['Completed', 'Cancelled'].includes(booking.status) && (
                                                                <button
                                                                    onClick={() => handleFinishBooking(booking._id)}
                                                                    disabled={isConfirming}
                                                                    style={{
                                                                        padding: '0.5rem 1.1rem',
                                                                        background: isConfirming ? '#94a3b8' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                                                        color: 'white',
                                                                        border: 'none', borderRadius: '6px',
                                                                        cursor: isConfirming ? 'not-allowed' : 'pointer', fontSize: '0.82rem',
                                                                        fontFamily: 'Lato, sans-serif', fontWeight: '700',
                                                                        letterSpacing: '0.04em', textTransform: 'uppercase',
                                                                        boxShadow: isConfirming ? 'none' : '0 2px 8px rgba(16, 185, 129, 0.3)',
                                                                        transition: 'all 0.15s'
                                                                    }}
                                                                    onMouseEnter={e => !isConfirming && (e.currentTarget.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.5)')}
                                                                    onMouseLeave={e => !isConfirming && (e.currentTarget.style.boxShadow = '0 2px 8px rgba(16, 185, 129, 0.3)')}
                                                                >
                                                                    {isConfirming ? 'Confirming...' : '✓ Booking Completed'}
                                                                </button>
                                                            )}

                                                            {booking.customerConfirmed && (
                                                                <span style={{ color: '#0d9488', fontSize: '0.82rem', fontWeight: '600', fontFamily: 'Lato, sans-serif', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                                                    ✓ Confirmed — Awaiting Team
                                                                </span>
                                                            )}

                                                            {(booking.status === 'AWAITING_CUSTOMER_APPROVAL' || booking.status === 'PRICE_CONFIRMED' || booking.status === 'FINAL_APPROVED') && (
                                                                <button
                                                                    onClick={() => setReviewBooking(booking)}
                                                                    style={{
                                                                        padding: '0.5rem 1.1rem',
                                                                        background: '#0f172a', color: 'white',
                                                                        border: 'none', borderRadius: '6px',
                                                                        cursor: 'pointer', fontSize: '0.82rem',
                                                                        fontFamily: 'Lato, sans-serif', fontWeight: '700',
                                                                        letterSpacing: '0.04em', textTransform: 'uppercase',
                                                                        transition: 'background 0.15s'
                                                                    }}
                                                                    onMouseEnter={e => e.currentTarget.style.background = '#c5a059'}
                                                                    onMouseLeave={e => e.currentTarget.style.background = '#0f172a'}
                                                                >{booking.status === 'PRICE_CONFIRMED' ? 'View Confirmed Quote' : 'Review Quote ›'}</button>
                                                            )}

                                                            {booking.status === 'Completed' && !booking.isReviewed && (
                                                                <button
                                                                    onClick={() => { setReviewData({ rating: 0, feedback: '' }); setShowReviewModal(booking); }}
                                                                    style={{
                                                                        padding: '0.5rem 1.1rem',
                                                                        background: '#c5a059', color: 'white',
                                                                        border: 'none', borderRadius: '6px',
                                                                        cursor: 'pointer', fontSize: '0.82rem',
                                                                        fontFamily: 'Lato, sans-serif', fontWeight: '700',
                                                                        letterSpacing: '0.04em', textTransform: 'uppercase'
                                                                    }}
                                                                >★ Leave Review</button>
                                                            )}

                                                            {booking.status === 'Completed' && booking.isReviewed && (
                                                                <span style={{ color: '#22c55e', fontSize: '0.82rem', fontWeight: '600', fontFamily: 'Lato, sans-serif', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                                                    ✓ Reviewed
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div style={{
                                    background: 'white', borderRadius: '12px', padding: '3rem 2rem',
                                    textAlign: 'center', border: '1px dashed #cbd5e1',
                                    boxShadow: '0 1px 4px rgba(15,23,42,0.04)'
                                }}>
                                    <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>📋</div>
                                    <p style={{ fontFamily: 'Lato, sans-serif', color: '#64748b', fontSize: '1rem', margin: 0 }}>No bookings yet. Start by selecting an event below!</p>
                                </div>
                            )}
                        </div>

                        {/* Section 2: Event Categories */}
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: '#111827' }}>Start a New Booking</h3>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                            gap: '2rem'
                        }}>
                            {events.map(pkg => (
                                <div key={pkg.id}
                                    className="service-card-dashboard"
                                    style={{
                                        background: 'white',
                                        borderRadius: '12px',
                                        overflow: 'hidden',
                                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                                        cursor: 'pointer',
                                        transition: 'transform 0.2s'
                                    }}
                                    onClick={() => handleEventSelect(pkg)}
                                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                                >
                                    <div style={{ height: '180px', overflow: 'hidden' }}>
                                        <img src={pkg.image} alt={pkg.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    </div>
                                    <div style={{ padding: '1.5rem', textAlign: 'center' }}>
                                        <h3 style={{ margin: 0 }}>{pkg.title}</h3>
                                        <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: '0.5rem' }}>{pkg.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                ) : view === 'cart-summary' ? (
                    <div className="cart-summary-view" style={{ maxWidth: '860px', margin: '0 auto' }}>
                        <button onClick={() => setView('booking-flow')} style={{
                            marginBottom: '1.5rem', background: 'none', border: 'none',
                            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem',
                            color: '#64748b', fontSize: '0.9rem', fontFamily: 'Lato, sans-serif',
                            letterSpacing: '0.02em', padding: 0
                        }}>
                            ← Back to Services
                        </button>

                        <div style={{ marginBottom: '2.5rem' }}>
                            <h2 style={{
                                fontFamily: 'Playfair Display, serif', fontSize: '2rem',
                                fontWeight: '600', color: '#0f172a', margin: 0, lineHeight: 1.2
                            }}>
                                Review Your Order
                            </h2>
                            <p style={{ marginTop: '0.4rem', color: '#64748b', fontFamily: 'Lato, sans-serif', fontSize: '0.95rem' }}>
                                {selectedEvent?.title} &mdash; Confirm your selections before booking
                            </p>
                            <div style={{ marginTop: '1rem', height: '2px', width: '48px', background: '#c5a059' }} />
                        </div>

                        {cartItems.length === 0 ? (
                            <div className="empty-state" style={{ background: 'white', padding: '3rem', borderRadius: '8px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                                <p style={{ color: '#64748b', marginBottom: '1.5rem', fontFamily: 'Lato, sans-serif' }}>Your cart is empty. Add services to get started.</p>
                                <button className="btn-action" onClick={() => setView('booking-flow')}>Browse Services</button>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

                                {/* ── Event Details Panel ── */}
                                <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                                    <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                                        <h3 style={{ margin: 0, fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', fontFamily: 'Lato, sans-serif' }}>Event Details</h3>
                                    </div>
                                    <div style={{ padding: '1.5rem' }}>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '1.25rem' }}>
                                            <div>
                                                <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: '600', fontSize: '0.82rem', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'Lato, sans-serif' }}>Primary Date</label>
                                                <input
                                                    type="date"
                                                    value={eventDate}
                                                    onChange={(e) => setEventDate(e.target.value)}
                                                    min={new Date().toISOString().split('T')[0]}
                                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '0.95rem', fontFamily: 'Lato, sans-serif', color: '#0f172a' }}
                                                />
                                            </div>
                                            <div>
                                                <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: '600', fontSize: '0.82rem', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'Lato, sans-serif' }}>Primary Venue</label>
                                                <input
                                                    type="text"
                                                    value={venue}
                                                    onChange={(e) => setVenue(e.target.value)}
                                                    placeholder="Enter venue address"
                                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '0.95rem', fontFamily: 'Lato, sans-serif', color: '#0f172a' }}
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: '600', fontSize: '0.82rem', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'Lato, sans-serif' }}>Additional Notes</label>
                                            <textarea
                                                value={customerNotes}
                                                onChange={(e) => setCustomerNotes(e.target.value)}
                                                placeholder="Special requests, themes, or anything we should know..."
                                                style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #d1d5db', minHeight: '90px', resize: 'vertical', fontSize: '0.95rem', fontFamily: 'Lato, sans-serif', color: '#0f172a', lineHeight: 1.6 }}
                                            />
                                        </div>
                                    </div>
                                </div>


                                {/* ── Services Panel ── */}
                                <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                                    <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <h3 style={{ margin: 0, fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', fontFamily: 'Lato, sans-serif' }}>Selected Services</h3>
                                            <span style={{ fontSize: '0.8rem', color: '#64748b', fontFamily: 'Lato, sans-serif' }}>({cartItems.length} item{cartItems.length !== 1 ? 's' : ''})</span>
                                        </div>
                                        <button
                                            onClick={() => setView('booking-flow')}
                                            style={{
                                                padding: '0.5rem 1rem',
                                                background: '#f0fdf4',
                                                color: '#166534',
                                                border: '1px solid #bbf7d0',
                                                borderRadius: '6px',
                                                fontSize: '0.8rem',
                                                fontWeight: '700',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.4rem',
                                                transition: 'all 0.2s'
                                            }}
                                            onMouseEnter={e => { e.currentTarget.style.background = '#dcfce7'; }}
                                            onMouseLeave={e => { e.currentTarget.style.background = '#f0fdf4'; }}
                                        >
                                            <span style={{ fontSize: '1rem' }}>+</span> Add More Services
                                        </button>
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                        {cartItems.map((item, idx) => {
                                            const serviceIcons = {
                                                catering: '🍽️', photography: '📸', cake: '🎂',
                                                decor: '🌸', music: '🎵', emcee: '🎤',
                                            };
                                            const serviceKey = Object.keys(serviceIcons).find(k =>
                                                item.service?.toLowerCase().includes(k)
                                            );
                                            const icon = serviceIcons[serviceKey] || '✨';

                                            const serviceColors = {
                                                catering: { bg: 'linear-gradient(135deg,#fff7ed,#ffedd5)', accent: '#d35400', border: '#fed7aa' },
                                                photography: { bg: 'linear-gradient(135deg,#f0f9ff,#e0f2fe)', accent: '#0284c7', border: '#bae6fd' },
                                                cake: { bg: 'linear-gradient(135deg,#fdf4ff,#fae8ff)', accent: '#9333ea', border: '#e9d5ff' },
                                                decor: { bg: 'linear-gradient(135deg,#f0fdf4,#dcfce7)', accent: '#16a34a', border: '#bbf7d0' },
                                                music: { bg: 'linear-gradient(135deg,#f5f3ff,#ede9fe)', accent: '#7c3aed', border: '#ddd6fe' },
                                                emcee: { bg: 'linear-gradient(135deg,#fff1f2,#ffe4e6)', accent: '#e11d48', border: '#fecdd3' },
                                            };
                                            const color = serviceColors[serviceKey] || { bg: 'linear-gradient(135deg,#f9fafb,#f3f4f6)', accent: '#374151', border: '#e5e7eb' };

                                            return (
                                                <div key={idx} style={{
                                                    borderBottom: idx < cartItems.length - 1 ? '1px solid #e2e8f0' : 'none',
                                                    padding: '1.5rem',
                                                    borderLeft: '3px solid #c5a059',
                                                    transition: 'background 0.15s',
                                                }}
                                                    onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                                                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                                >
                                                    {/* Row: name + price + actions */}
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                        <div>
                                                            <h4 style={{
                                                                margin: 0, fontSize: '1.05rem', fontWeight: '600',
                                                                color: '#0f172a', fontFamily: 'Playfair Display, serif'
                                                            }}>{item.service}</h4>
                                                            {item.customization?.cuisines && (
                                                                <p style={{ margin: '0.2rem 0 0', fontSize: '0.82rem', color: '#64748b', fontFamily: 'Lato, sans-serif' }}>
                                                                    {item.customization.cuisines} &middot; {item.customization.totalGuests} guests total
                                                                </p>
                                                            )}
                                                        </div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginLeft: '1rem' }}>
                                                            {item.price > 0 ? (
                                                                <span style={{ fontWeight: '700', fontSize: '1.05rem', color: '#0f172a', fontFamily: 'Lato, sans-serif', whiteSpace: 'nowrap' }}>₹{item.price.toLocaleString()}</span>
                                                            ) : (
                                                                <span style={{ fontSize: '0.8rem', color: '#92400e', background: '#fef3c7', border: '1px solid #fcd34d', padding: '0.2rem 0.6rem', borderRadius: '4px', fontWeight: '600', fontFamily: 'Lato, sans-serif' }}>Quote Requested</span>
                                                            )}
                                                            <div style={{ display: 'flex', gap: '0.75rem' }}>
                                                                <button onClick={() => initiateEdit(idx)} style={{ background: 'none', border: 'none', color: '#c5a059', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer', padding: 0, letterSpacing: '0.04em', fontFamily: 'Lato, sans-serif', textTransform: 'uppercase' }}>Edit</button>
                                                                <button onClick={() => {
                                                                    const newCart = cartItems.filter((_, i) => i !== idx);
                                                                    setCartItems(newCart);
                                                                    localStorage.setItem(`cart_${user.id}_${selectedEvent.id}`, JSON.stringify(newCart));
                                                                }} style={{ background: 'none', border: 'none', color: '#94a3b8', fontWeight: '600', fontSize: '0.82rem', cursor: 'pointer', padding: 0, letterSpacing: '0.04em', fontFamily: 'Lato, sans-serif', textTransform: 'uppercase' }}>Remove</button>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Catering multi-cuisine rows */}
                                                    {item.customization?.cuisineSelections && (
                                                        <div style={{ marginTop: '0.75rem', borderTop: '1px solid #f1f5f9', paddingTop: '0.75rem' }}>
                                                            {Object.entries(item.customization.cuisineSelections).map(([cuisineName, sel], ci) => (
                                                                <div key={cuisineName} style={{
                                                                    display: 'flex', alignItems: 'center', gap: '1.5rem',
                                                                    padding: '0.5rem 0',
                                                                    borderBottom: ci < Object.keys(item.customization.cuisineSelections).length - 1 ? '1px solid #f1f5f9' : 'none',
                                                                    flexWrap: 'wrap'
                                                                }}>
                                                                    <span style={{ fontWeight: '600', color: '#0f172a', fontSize: '0.88rem', fontFamily: 'Lato, sans-serif', minWidth: '140px' }}>{cuisineName}</span>
                                                                    {sel.tier && <span style={{ fontSize: '0.78rem', color: '#92400e', background: '#fef3c7', padding: '0.15rem 0.55rem', borderRadius: '4px', fontWeight: '600', fontFamily: 'Lato, sans-serif' }}>{sel.tier}</span>}
                                                                    {sel.guestCount > 0 && <span style={{ fontSize: '0.8rem', color: '#64748b', fontFamily: 'Lato, sans-serif' }}>{sel.guestCount} guests</span>}
                                                                    {sel.items?.length > 0 && <span style={{ fontSize: '0.78rem', color: '#64748b', fontFamily: 'Lato, sans-serif' }}>+{sel.items.length} add-ons</span>}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {/* Other service customization tags */}
                                                    {item.customization && !item.customization.cuisineSelections && (
                                                        <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                                            {getDisplayableCustomization(item.customization).map(({ label, value }, kIdx) => (
                                                                <div key={kIdx} style={{ fontSize: '0.78rem', color: '#475569', display: 'flex', justifyContent: 'space-between' }}>
                                                                    <span style={{ fontWeight: '600', opacity: 0.8 }}>{label}:</span>
                                                                    <span style={{ textAlign: 'right', flex: 1, marginLeft: '1rem' }}>{value}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {/* Reference photos */}
                                                    {item.customization?.referencePhotos?.length > 0 && (
                                                        <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                            {item.customization.referencePhotos.map((photo, i) => (
                                                                <a key={i} href={photo} target="_blank" rel="noopener noreferrer">
                                                                    <img src={photo} alt={`Ref ${i + 1}`} style={{ width: '44px', height: '44px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #e2e8f0' }} />
                                                                </a>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {/* Card Footer actions - No longer duplicate; actions moved to row header */}

                                                    {/* Per-service event details (non-photography) */}
                                                    {item.customization?.selectedEvents?.length > 0 && !item.service?.toLowerCase().includes('photography') && (
                                                        <div style={{ marginTop: '1rem', padding: '1rem 1.25rem', background: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: '0.75rem', fontFamily: 'Lato, sans-serif' }}>Event-Specific Details</div>
                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                                                {item.customization.selectedEvents.map(eventName => (
                                                                    <div key={eventName} style={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr', gap: '0.75rem', alignItems: 'center' }}>
                                                                        <div style={{ fontWeight: '600', color: '#334155', fontSize: '0.88rem', whiteSpace: 'nowrap', fontFamily: 'Lato, sans-serif' }}>{eventName}</div>
                                                                        <input type="date" value={item.customization.eventDetails?.[eventName]?.date || ''}
                                                                            onChange={(e) => {
                                                                                const newCart = [...cartItems];
                                                                                if (!newCart[idx].customization.eventDetails) newCart[idx].customization.eventDetails = {};
                                                                                if (!newCart[idx].customization.eventDetails[eventName]) newCart[idx].customization.eventDetails[eventName] = {};
                                                                                newCart[idx].customization.eventDetails[eventName].date = e.target.value;
                                                                                setCartItems(newCart);
                                                                                localStorage.setItem(`cart_${user.id}_${selectedEvent.id}`, JSON.stringify(newCart));
                                                                            }}
                                                                            style={{ padding: '0.45rem 0.6rem', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '0.85rem', fontFamily: 'Lato, sans-serif' }}
                                                                        />
                                                                        <input type="text" placeholder="Venue" value={item.customization.eventDetails?.[eventName]?.venue || ''}
                                                                            onChange={(e) => {
                                                                                const newCart = [...cartItems];
                                                                                if (!newCart[idx].customization.eventDetails) newCart[idx].customization.eventDetails = {};
                                                                                if (!newCart[idx].customization.eventDetails[eventName]) newCart[idx].customization.eventDetails[eventName] = {};
                                                                                newCart[idx].customization.eventDetails[eventName].venue = e.target.value;
                                                                                setCartItems(newCart);
                                                                                localStorage.setItem(`cart_${user.id}_${selectedEvent.id}`, JSON.stringify(newCart));
                                                                            }}
                                                                            style={{ padding: '0.45rem 0.6rem', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '0.85rem', fontFamily: 'Lato, sans-serif' }}
                                                                        />
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>


                                {/* ── Order Total ── */}
                                <div style={{
                                    background: '#0f172a',
                                    borderRadius: '8px', padding: '1.5rem 2rem',
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                }}>
                                    <div>
                                        <div style={{ color: '#94a3b8', fontSize: '0.72rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.25rem', fontFamily: 'Lato, sans-serif' }}>Estimated Total</div>
                                        {cartItems.some(item => item.price === 0) && (
                                            <div style={{ color: '#c5a059', fontSize: '0.75rem', fontFamily: 'Lato, sans-serif' }}>* Excludes items awaiting quote</div>
                                        )}
                                    </div>
                                    <div style={{ fontSize: '2rem', fontWeight: '700', color: 'white', fontFamily: 'Playfair Display, serif', letterSpacing: '-0.01em' }}>
                                        ₹{cartItems.reduce((sum, item) => sum + (item.price || 0), 0).toLocaleString()}
                                    </div>
                                </div>

                                {/* ── Bottom Actions ── */}
                                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap' }}>
                                    <button
                                        onClick={() => setView('booking-flow')}
                                        style={{
                                            padding: '0.75rem 1.5rem',
                                            background: 'white',
                                            color: '#166534',
                                            border: '1px solid #166534',
                                            borderRadius: '8px',
                                            fontWeight: '600',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.5rem'
                                        }}
                                    >
                                        <span style={{ fontSize: '1.2rem' }}>+</span> Add More Services
                                    </button>
                                    <button onClick={handleSaveAsDraft}
                                        style={{
                                            padding: '0.75rem 1.5rem',
                                            background: 'white',
                                            color: '#4f46e5',
                                            border: '1px solid #4f46e5',
                                            borderRadius: '8px',
                                            fontWeight: '600',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        Save as Draft
                                    </button>
                                    <button className="btn-action" onClick={confirmBooking} style={{ fontSize: '1.1rem', padding: '0.75rem 2rem' }}>
                                        Confirm Booking
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Pass a way to view cart from BookingFlow */}
                        <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
                            <button onClick={() => { loadCart(selectedEvent); setView('cart-summary'); }} className="btn-view-cart">
                                <span className="btn-view-cart-icon">🛒</span> Review & Book
                            </button>
                        </div>
                        <BookingFlow
                            event={selectedEvent}
                            onBack={handleBack}
                            itemToEdit={itemToEditIndex !== null ? cartItems[itemToEditIndex] : null}
                            onAddToCart={handleAddToCartFromFlow}
                        />
                    </>
                )}
            </div>
        </div>
    );
};

export default CustomerDashboard;
