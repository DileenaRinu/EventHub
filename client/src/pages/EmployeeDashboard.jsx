import React from 'react';
import API_URL from '../config';
import './Dashboard.css';

import { useNotification } from '../context/NotificationContext';
import { getDisplayableCustomization, formatCustomValue } from '../utils/formatters';
import VisualServiceEditor from '../components/dashboard/VisualServiceEditor';
import { useNavigate } from 'react-router-dom';
import ServiceCustomizer from '../components/booking/ServiceCustomizer';

const EmployeeDashboard = () => {
    const SERVICE_TYPES = [
        { id: 'catering', label: 'Catering' },
        { id: 'cake', label: 'Cake' },
        { id: 'emcee', label: 'Emcee' },
        { id: 'decor', label: 'Decor' },
        { id: 'photography', label: 'Photography' },
        { id: 'music', label: 'Music' },
        { id: 'other', label: 'Other/Generic' }
    ];
    const navigate = useNavigate();

    const [user, setUser] = React.useState(() => {
        try {
            return JSON.parse(sessionStorage.getItem('user') || '{}');
        } catch (e) {
            return {};
        }
    });

    React.useEffect(() => {
        if (!user || !user.id || user.role !== 'employee') {
            navigate('/login');
        }
    }, [user, navigate]);

    const { notify } = useNotification();

    const [view, setView] = React.useState('overview');
    const [selectedEvent, setSelectedEvent] = React.useState(null);
    const [bookings, setBookings] = React.useState([]);
    const [events, setEvents] = React.useState([]);
    const [services, setServices] = React.useState([]);
    const [editingService, setEditingService] = React.useState(null);
    const [manageBooking, setManageBooking] = React.useState(null);
    const [priceQuote, setPriceQuote] = React.useState('');
    const [employeeNote, setEmployeeNote] = React.useState('');
    const [editingCartItem, setEditingCartItem] = React.useState(null);
    const [isConfirming, setIsConfirming] = React.useState(false);

    // Notification state
    const [notifOpen, setNotifOpen] = React.useState(false);
    const [seenIds, setSeenIds] = React.useState(() => {
        try { return JSON.parse(localStorage.getItem('emp_seen_notifs') || '[]'); } catch { return []; }
    });
    const notifTrayRef = React.useRef(null);

    // ── Fetch events + services on mount ──────────────────────────────────────
    React.useEffect(() => {
        const fetchData = async () => {
            try {
                const [eventsRes, servicesRes] = await Promise.all([
                    fetch(`${API_URL}/api/events`),
                    fetch(`${API_URL}/api/services`)
                ]);
                if (eventsRes.ok) setEvents(await eventsRes.json());
                if (servicesRes.ok) setServices(await servicesRes.json());
            } catch (error) {
                console.error('Failed to fetch data:', error);
                notify('Failed to load dashboard data.', 'error');
            }
        };
        fetchData();
    }, []);

    // ── Always-on bookings polling (every 30 s) ───────────────────────────────
    const fetchBookings = React.useCallback(async () => {
        try {
            const token = sessionStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/bookings`, {
                headers: { 'x-auth-token': token }
            });
            if (res.ok) setBookings(await res.json());
        } catch (err) {
            console.error('Failed to fetch bookings:', err);
        }
    }, []);

    React.useEffect(() => {
        fetchBookings();
        const interval = setInterval(fetchBookings, 30000);
        return () => clearInterval(interval);
    }, [fetchBookings]);

    // ── Approval polling ──────────────────────────────────────────────────────
    React.useEffect(() => {
        if (user.id && !user.isApproved) {
            const checkApproval = async () => {
                try {
                    const res = await fetch(`${API_URL}/api/auth/user/${user.id}`);
                    if (res.ok) {
                        const updatedUser = await res.json();
                        if (updatedUser.isApproved) {
                            const newUser = { ...user, isApproved: true };
                            sessionStorage.setItem('user', JSON.stringify(newUser));
                            setUser(newUser);
                        }
                    }
                } catch (error) {
                    console.error('Error checking approval status:', error);
                }
            };
            checkApproval();
        }
    }, [user.id, user.isApproved]);

    // ── Body scroll lock ──────────────────────────────────────────────────────
    React.useEffect(() => {
        document.body.style.overflow = (manageBooking || editingService) ? 'hidden' : 'unset';
        return () => { document.body.style.overflow = 'unset'; };
    }, [manageBooking, editingService]);

    // ── Close notification tray on outside click ──────────────────────────────
    React.useEffect(() => {
        const handleClickOutside = (e) => {
            if (notifTrayRef.current && !notifTrayRef.current.contains(e.target)) {
                setNotifOpen(false);
            }
        };
        if (notifOpen) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [notifOpen]);

    // ── Derived notification data ─────────────────────────────────────────────
    const newBookings = bookings.filter(b => b.status === 'BOOKED' && !b.employee);
    const changeRequests = bookings.filter(b =>
        ['EDIT_REQUESTED', 'PENDING_REVIEW_AFTER_EDIT', 'Changes Requested', 'CONFIRMED_BY_CUSTOMER'].includes(b.status) &&
        (b.employee?._id === user.id || b.employee === user.id)
    );
    const unseenNew = newBookings.filter(b => !seenIds.includes(b._id));
    const unseenChange = changeRequests.filter(b => !seenIds.includes(b._id));
    const totalUnread = unseenNew.length + unseenChange.length;

    const markAllSeen = () => {
        const allIds = [...newBookings, ...changeRequests].map(b => b._id);
        const merged = [...new Set([...seenIds, ...allIds])];
        setSeenIds(merged);
        localStorage.setItem('emp_seen_notifs', JSON.stringify(merged));
    };

    const handleBellClick = () => {
        setNotifOpen(prev => !prev);
        if (!notifOpen) markAllSeen();
    };

    // formatCustomValue removed - now imported from utils/formatters


    // ── Handlers ──────────────────────────────────────────────────────────────
    const handleOpenManage = (booking) => {
        setManageBooking(booking);
        setPriceQuote(booking.totalAmount || '');
        setEmployeeNote(booking.employeeNotes || '');
        setEditingCartItem(null);
    };

    const handleSendQuote = async () => {
        if (!manageBooking) return;
        try {
            const token = sessionStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/bookings/${manageBooking._id}/details`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                body: JSON.stringify({
                    totalAmount: Number(priceQuote),
                    employeeNotes: employeeNote,
                    cart: manageBooking.cart,
                    employee: user.id
                })
            });
            if (res.ok) {
                notify('Update Successful!', 'success');
                setManageBooking(null);
                fetchBookings();
            } else {
                notify('Failed to update booking.', 'error');
            }
        } catch (err) {
            console.error(err);
            notify('Failed to update booking.', 'error');
        }
    };

    const handleUpdateBookingStatus = async (bookingId, newStatus) => {
        try {
            const token = sessionStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/bookings/${bookingId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                body: JSON.stringify({ status: newStatus })
            });
            if (res.ok) {
                notify(`Status updated to ${newStatus}`, 'success');
                setBookings(bookings.map(b => b._id === bookingId ? { ...b, status: newStatus } : b));
                if (manageBooking && manageBooking._id === bookingId) {
                    setManageBooking({ ...manageBooking, status: newStatus });
                }
            }
        } catch (err) {
            console.error(err);
            notify('Error updating status.', 'error');
        }
    };

    const handleRemoveItem = (indexToRemove) => {
        if (!window.confirm('Remove this item?')) return;
        const newCart = manageBooking.cart.filter((_, idx) => idx !== indexToRemove);
        const newTotal = newCart.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
        setManageBooking({ ...manageBooking, cart: newCart, totalAmount: newTotal });
        setPriceQuote(newTotal);
    };

    const handleUpdateCartItem = (index, updatedItem) => {
        const newCart = [...manageBooking.cart];
        newCart[index] = updatedItem;
        const newTotal = newCart.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
        setManageBooking({ ...manageBooking, cart: newCart, totalAmount: newTotal });
        setPriceQuote(newTotal);
        setEditingCartItem(null);
        notify('Service updated!', 'success');
    };

    const handleUpdateService = async (updatedService) => {
        try {
            const token = sessionStorage.getItem('token');
            const isNew = !updatedService.id;
            const url = isNew ? `${API_URL}/api/services` : `${API_URL}/api/services/${updatedService.id}`;
            const method = isNew ? 'POST' : 'PUT';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                body: JSON.stringify(updatedService)
            });
            if (res.ok) {
                const final = await res.json();
                if (isNew) setServices([...services, final]);
                else setServices(services.map(s => s.id === final.id ? final : s));
                setEditingService(null);
                notify('Service saved!', 'success');
            }
        } catch (err) { console.error(err); }
    };

    const handleAddService = (type = 'catering') => {
        setEditingService({
            title: '',
            description: '',
            image: '/images/placeholder.jpg',
            type: type,
            customization: {},
            price: 0,
            pricingType: 'fixed'
        });
    };

    const handleAcceptBooking = async (bookingId) => {
        try {
            const token = sessionStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/bookings/${bookingId}/assign`, {
                method: 'PUT',
                headers: { 'x-auth-token': token }
            });
            if (res.ok) {
                const updated = await res.json();
                setBookings(bookings.map(b => b._id === updated._id ? updated : b));
                notify('Booking accepted! Status set to Under Review.', 'success');
            } else {
                const errData = await res.json().catch(() => ({}));
                notify(errData.msg || `Failed to accept booking (${res.status})`, 'error');
                console.error('Accept booking error:', res.status, errData);
            }
        } catch (err) {
            console.error('Accept booking network error:', err);
            notify('Network error. Please try again.', 'error');
        }
    };

    // ── Pending approval screen ───────────────────────────────────────────────
    if (user.id && !user.isApproved) {
        return (
            <div className="dashboard-page">
                <div className="container dashboard-container">
                    <div className="alert-card" style={{ backgroundColor: '#fff3cd', color: '#856404', padding: '2rem', borderRadius: '8px', border: '1px solid #ffeeba', textAlign: 'center', marginTop: '2rem' }}>
                        <h2 style={{ marginBottom: '1rem' }}>⚠️ Account Pending Approval</h2>
                        <p>Welcome, <strong>{user.name}</strong>! Your account is pending admin approval.</p>
                        <p>Please check back later.</p>
                    </div>
                </div>
            </div>
        );
    }

    // ── Status colour helper ──────────────────────────────────────────────────
    const statusColor = (status) => {
        const map = {
            'BOOKED': { bg: '#fef3c7', color: '#92400e' },
            'AWAITING_CUSTOMER_APPROVAL': { bg: '#fff7ed', color: '#f97316' },
            'PRICE_CONFIRMED': { bg: '#eff6ff', color: '#1d4ed8' },
            'EDIT_REQUESTED': { bg: '#f5f3ff', color: '#7c3aed' },
            'EDIT_ALLOWED': { bg: '#fdf2f8', color: '#9d174d' },
            'PENDING_REVIEW_AFTER_EDIT': { bg: '#f0f9ff', color: '#0369a1' },
            'CONFIRMED_BY_CUSTOMER': { bg: '#f0fdfa', color: '#0d9488' },
            'FINAL_APPROVED': { bg: '#dcfce7', color: '#166534' },
            'Approved': { bg: '#dcfce7', color: '#166534' },
            'Completed': { bg: '#d1fae5', color: '#065f46' },
            'Pending': { bg: '#fef3c7', color: '#92400e' },
            'Changes Requested': { bg: '#fee2e2', color: '#991b1b' },
        };
        return map[status] || { bg: '#f3f4f6', color: '#374151' };
    };

    // ─────────────────────────────────────────────────────────────────────────
    return (
        <div className="dashboard-page">
            <div className="container dashboard-container">

                {/* ── Header ──────────────────────────────────────────────── */}
                <div style={{ marginBottom: '2rem' }}>
                    <h2 className="dashboard-title" style={{ marginBottom: '0.25rem' }}>Employee Portal</h2>
                    <p className="welcome-text" style={{ marginBottom: 0 }}>Welcome back, {user.name}!</p>
                </div>

                {/* ── Manage Booking Modal ─────────────────────────────────── */}
                {manageBooking && (
                    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', zIndex: 9999, overflowY: 'auto', padding: '2rem 0' }}>
                        <div style={{ background: 'white', borderRadius: '16px', maxWidth: '900px', width: '95%', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
                            <div style={{ padding: '1.25rem 2rem', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#4b5563' }}>Booking Details: #{manageBooking._id.slice(-6).toUpperCase()}</h3>
                                <button onClick={() => setManageBooking(null)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
                            </div>

                            <div style={{ background: '#1e293b', padding: '1.5rem 2rem', color: 'white', display: 'flex', justifyContent: 'space-between' }}>
                                <div>
                                    <h2 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '800', letterSpacing: '-0.025em', color: 'white' }}>{manageBooking.eventTitle}</h2>
                                    <div style={{ marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.9rem', opacity: 0.9 }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>📅 {new Date(manageBooking.date).toLocaleDateString()}</span>
                                        <span style={{ width: '1px', height: '14px', background: 'rgba(255,255,255,0.3)' }}></span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>📍 {manageBooking.venue}</span>
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ padding: '0.4rem 1rem', background: statusColor(manageBooking.status).bg, color: statusColor(manageBooking.status).color, borderRadius: '20px', fontWeight: 'bold', fontSize: '0.85rem' }}>{manageBooking.status}</div>
                                </div>
                            </div>

                            <div style={{ padding: '2rem', display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '2rem' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                    {editingCartItem ? (
                                        <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', alignItems: 'center' }}>
                                                <h4 style={{ margin: 0 }}>Configure {editingCartItem.item.service}</h4>
                                                <button onClick={() => setEditingCartItem(null)} style={{ background: '#f1f5f9', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>✕ Cancel</button>
                                            </div>
                                            <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
                                                <ServiceCustomizer
                                                    service={services.find(s => s.title === editingCartItem.item.service) || { title: editingCartItem.item.service, customization: {} }}
                                                    eventType={manageBooking.eventTitle}
                                                    initialData={editingCartItem.item}
                                                    onAddToCart={(updatedItem) => handleUpdateCartItem(editingCartItem.index, updatedItem)}
                                                />
                                            </div>
                                        </div>
                                    ) : (
                                        <div style={{ background: 'white', border: '1px solid #eee', borderRadius: '12px', overflow: 'hidden' }}>
                                            <div style={{ padding: '1rem', background: '#f8fafc', fontWeight: 'bold' }}>
                                                Services
                                            </div>
                                            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                                {manageBooking.cart?.map((item, idx) => (
                                                    <div key={idx} style={{ padding: '1rem', borderBottom: '1px solid #f1f5f9' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                            <div style={{ flex: 1 }}>
                                                                <div style={{ fontWeight: '700', color: '#111827' }}>{item.service}</div>
                                                                <div style={{ marginTop: '0.25rem' }}>
                                                                    {getDisplayableCustomization(item.customization).map(({ label, value }, kIdx) => (
                                                                        <div key={kIdx} style={{ fontSize: '0.75rem', color: '#6b7280', display: 'flex', justifyContent: 'space-between', marginTop: '0.2rem' }}>
                                                                            <span style={{ fontWeight: '600' }}>{label}:</span>
                                                                            <span style={{ textAlign: 'right', flex: 1, marginLeft: '1rem' }}>{value}</span>
                                                                        </div>
                                                                    ))}
                                                                    {(item.customization?.photos || item.customization?.referencePhotos) && (
                                                                        <div style={{ marginTop: '0.5rem' }}>
                                                                            <div style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', marginBottom: '0.25rem' }}>Customer Photos:</div>
                                                                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                                                {(item.customization.photos || item.customization.referencePhotos).map((photo, pIdx) => (
                                                                                    <a key={pIdx} href={`${API_URL}${photo}`} target="_blank" rel="noopener noreferrer">
                                                                                        <img
                                                                                            src={`${API_URL}${photo}`}
                                                                                            alt="Ref"
                                                                                            style={{
                                                                                                width: '40px',
                                                                                                height: '40px',
                                                                                                borderRadius: '6px',
                                                                                                objectFit: 'cover',
                                                                                                border: '1px solid #e2e8f0'
                                                                                            }}
                                                                                        />
                                                                                    </a>
                                                                                ))}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <div style={{ textAlign: 'right', marginLeft: '1rem' }}>
                                                                <div style={{ fontWeight: '700', color: '#059669' }}>₹{item.price?.toLocaleString()}</div>
                                                                {!['Completed', 'Cancelled', 'FINAL_APPROVED'].includes(manageBooking.status) && (
                                                                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
                                                                        <button onClick={() => setEditingCartItem({ index: idx, item: { ...item } })} style={{ color: '#4f46e5', fontSize: '0.75rem', border: 'none', background: 'none', cursor: 'pointer', fontWeight: '600' }}>Edit Service</button>
                                                                        <button onClick={() => handleRemoveItem(idx)} style={{ color: '#ef4444', fontSize: '0.75rem', border: 'none', background: 'none', cursor: 'pointer', fontWeight: '600' }}>Remove</button>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                    <div style={{ flex: 1, background: '#f8fafc', padding: '1.5rem', borderRadius: '12px', border: '1px solid #eee' }}>
                                        <h4 style={{ margin: '0 0 1rem' }}>Feed</h4>
                                        {manageBooking.customerNotes && (
                                            <div style={{ marginBottom: '1rem', fontSize: '0.85rem', padding: '0.75rem', background: '#fffbeb', borderRadius: '8px', border: '1px solid #fef3c7' }}>
                                                <strong>Client Enquiry:</strong>
                                                <div style={{ marginTop: '0.25rem', color: '#374151' }}>{manageBooking.customerNotes.split('[Change Req')[0]}</div>
                                            </div>
                                        )}
                                        {manageBooking.changeLog?.filter(log => log.author !== 'System').map((log, idx) => (
                                            <div key={idx} style={{ fontSize: '0.8rem', marginBottom: '0.5rem', padding: '0.5rem', borderRadius: '6px', background: log.author === 'Customer' ? '#eff6ff' : '#f0fdf4' }}>
                                                <strong>{log.author}:</strong> {log.message}
                                            </div>
                                        ))}
                                    </div>
                                    <div style={{ padding: '1.5rem', background: 'white', border: '1px solid #eee', borderRadius: '12px' }}>
                                        {['Completed', 'Cancelled', 'FINAL_APPROVED'].includes(manageBooking.status) ? (
                                            /* ── View-only mode for closed bookings ── */
                                            <>
                                                {manageBooking.totalAmount > 0 && (
                                                    <div style={{ marginBottom: '1rem' }}>
                                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.85rem', color: '#6b7280' }}>Final Quote</label>
                                                        <div style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', fontWeight: '700', color: '#059669', fontSize: '1.1rem' }}>₹{manageBooking.totalAmount.toLocaleString()}</div>
                                                    </div>
                                                )}
                                                {manageBooking.employeeNotes && (
                                                    <div style={{ marginBottom: '1rem' }}>
                                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.85rem', color: '#6b7280' }}>Employee Note</label>
                                                        <div style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', color: '#374151', fontSize: '0.9rem' }}>{manageBooking.employeeNotes}</div>
                                                    </div>
                                                )}
                                                <div style={{ width: '100%', padding: '0.85rem', background: ['Completed', 'FINAL_APPROVED'].includes(manageBooking.status) ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: ['Completed', 'FINAL_APPROVED'].includes(manageBooking.status) ? '#059669' : '#dc2626', border: `1px solid ${['Completed', 'FINAL_APPROVED'].includes(manageBooking.status) ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`, borderRadius: '8px', textAlign: 'center', fontWeight: '800', fontSize: '0.95rem' }}>
                                                    {manageBooking.status === 'Completed' ? '✅ Booking Completed' : manageBooking.status === 'Cancelled' ? '❌ Booking Cancelled' : manageBooking.status === 'CONFIRMED_BY_CUSTOMER' ? '⌛ Awaiting Your Confirmation' : '✅ Booking Confirmed — No Further Edits'}
                                                </div>
                                            </>
                                        ) : (
                                            /* ── Normal editable mode ── */
                                            <>
                                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.85rem' }}>Quote (₹)</label>
                                                <input
                                                    type="number"
                                                    value={priceQuote}
                                                    onChange={e => {
                                                        const val = e.target.value.replace(/^0+/, '');
                                                        setPriceQuote(val);
                                                    }}
                                                    style={{ width: '100%', padding: '0.5rem', marginBottom: '1rem', borderRadius: '6px', border: '1px solid #d1d5db' }}
                                                />
                                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.85rem' }}>Note to Customer</label>
                                                <textarea value={employeeNote} onChange={e => setEmployeeNote(e.target.value)} style={{ width: '100%', padding: '0.5rem', height: '70px', marginBottom: '1rem', borderRadius: '6px', border: '1px solid #d1d5db', resize: 'vertical' }} />

                                                {/* Status Specific Actions */}
                                                {manageBooking.status === 'EDIT_REQUESTED' && (
                                                    <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
                                                        <button
                                                            onClick={() => handleUpdateBookingStatus(manageBooking._id, 'EDIT_ALLOWED')}
                                                            style={{ flex: 1, padding: '0.75rem', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}
                                                        >
                                                            Allow Edit
                                                        </button>
                                                        <button
                                                            onClick={() => handleUpdateBookingStatus(manageBooking._id, 'PRICE_CONFIRMED')}
                                                            style={{ flex: 1, padding: '0.75rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}
                                                        >
                                                            Reject Edit
                                                        </button>
                                                    </div>
                                                )}

                                                {manageBooking.status === 'PENDING_REVIEW_AFTER_EDIT' && (
                                                    <button
                                                        onClick={() => handleUpdateBookingStatus(manageBooking._id, 'FINAL_APPROVED')}
                                                        style={{ width: '100%', marginBottom: '1rem', padding: '0.75rem', background: '#c5a059', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}
                                                    >
                                                        Finalize & Approve Changes
                                                    </button>
                                                )}

                                                {!manageBooking.employeeConfirmed && !['Completed', 'Cancelled'].includes(manageBooking.status) && (
                                                    <button
                                                        onClick={async () => {
                                                            if (isConfirming) return;
                                                            setIsConfirming(true);
                                                            try {
                                                                const token = sessionStorage.getItem('token');
                                                                const res = await fetch(`${API_URL}/api/bookings/${manageBooking._id}/details`, {
                                                                    method: 'PUT',
                                                                    headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                                                                    body: JSON.stringify({ status: 'EMPLOYEE_CONFIRMED' })
                                                                });
                                                                if (res.ok) {
                                                                    notify('Booking confirmed!', 'success');
                                                                    setManageBooking({ ...manageBooking, employeeConfirmed: true });
                                                                    setBookings(bookings.map(b => b._id === manageBooking._id ? { ...b, employeeConfirmed: true } : b));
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
                                                        }}
                                                        disabled={isConfirming}
                                                        style={{
                                                            width: '100%', marginBottom: '1rem', padding: '0.85rem',
                                                            background: isConfirming ? '#94a3b8' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                                            color: 'white', border: 'none', borderRadius: '8px',
                                                            cursor: isConfirming ? 'not-allowed' : 'pointer', fontWeight: '800', fontSize: '0.95rem',
                                                            boxShadow: isConfirming ? 'none' : '0 4px 12px rgba(16, 185, 129, 0.3)',
                                                            letterSpacing: '0.03em'
                                                        }}
                                                    >
                                                        {isConfirming ? 'Confirming...' : '✓ Booking Confirmed'}
                                                    </button>
                                                )}
                                                {manageBooking.employeeConfirmed && (
                                                    <div style={{ width: '100%', marginBottom: '1rem', padding: '0.85rem', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '8px', textAlign: 'center', fontWeight: '800', fontSize: '0.95rem' }}>
                                                        ✓ Booking Confirmed
                                                    </div>
                                                )}

                                                <button
                                                    onClick={handleSendQuote}
                                                    disabled={!priceQuote || priceQuote.toString().trim() === '' || manageBooking.status === 'EDIT_ALLOWED'}
                                                    style={{
                                                        width: '100%',
                                                        padding: '0.75rem',
                                                        background: (!priceQuote || priceQuote.toString().trim() === '' || manageBooking.status === 'EDIT_ALLOWED') ? '#9ca3af' : '#4f46e5',
                                                        color: 'white',
                                                        border: 'none',
                                                        borderRadius: '8px',
                                                        cursor: (!priceQuote || priceQuote.toString().trim() === '' || manageBooking.status === 'EDIT_ALLOWED') ? 'not-allowed' : 'pointer',
                                                        fontWeight: '700'
                                                    }}
                                                >
                                                    {manageBooking.status === 'EDIT_ALLOWED' ? 'Wait for Client Edits' : 'Send Quote Update'}
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {editingService && (
                    <VisualServiceEditor service={editingService} onSave={handleUpdateService} onCancel={() => setEditingService(null)} />
                )}

                {/* ── Overview Cards ────────────────────────────────────── */}
                {view === 'overview' && (
                    <div style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'center' }}>
                        {/* Client Requests Card */}
                        <div className="dashboard-card" onClick={() => setView('bookings')} style={{ cursor: 'pointer', position: 'relative', overflow: 'visible', maxWidth: '600px', width: '100%' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <h3 style={{ marginBottom: '0.5rem' }}>Client Requests</h3>
                                {(newBookings.length + changeRequests.length) > 0 && (
                                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                                        {newBookings.length > 0 && (
                                            <span style={{ background: '#fef3c7', color: '#92400e', fontSize: '0.72rem', fontWeight: '800', padding: '0.2rem 0.6rem', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                                🆕 {newBookings.length} New
                                            </span>
                                        )}
                                        {changeRequests.length > 0 && (
                                            <span style={{ background: '#fee2e2', color: '#991b1b', fontSize: '0.72rem', fontWeight: '800', padding: '0.2rem 0.6rem', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                                🔄 {changeRequests.length} Changes
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                            <p style={{ color: '#6b7280', marginBottom: '1.25rem', fontSize: '0.9rem' }}>
                                {bookings.length > 0
                                    ? `${bookings.length} total booking${bookings.length !== 1 ? 's' : ''} · Manage and send quotes`
                                    : 'Manage and process new booking requests.'}
                            </p>
                            <button className="btn-action">View Bookings</button>
                        </div>
                    </div>
                )}

                {/* ── Views ───────────────────────────────────────────────── */}
                {(view === 'overview' || view === 'events') ? (
                    <div className="events-view">
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', color: '#111827' }}>Event Categories</h3>
                        {events.length === 0 ? (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                                {[1, 2, 3].map(i => (
                                    <div key={i} style={{ background: '#f1f5f9', borderRadius: '12px', height: '200px', animation: 'pulse 1.5s infinite' }} />
                                ))}
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                                {events.map(pkg => (
                                    <div key={pkg.id} className="service-card-dashboard" onClick={() => { setSelectedEvent(pkg); setView('services'); }} style={{ cursor: 'pointer', background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', transition: 'all 0.2s' }}
                                        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                                        onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                                    >
                                        <img src={pkg.image} alt={pkg.title} style={{ width: '100%', height: '150px', objectFit: 'cover' }} />
                                        <div style={{ padding: '1rem' }}>
                                            <h4 style={{ margin: 0, color: '#111827' }}>{pkg.title}</h4>
                                            <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', color: '#9ca3af' }}>Click to edit services</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                ) : view === 'bookings' ? (
                    <div className="bookings-view">
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem' }}>
                            <button onClick={() => setView('overview')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9rem', color: '#6b7280', display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0.3rem 0', fontWeight: '600' }}>← Back</button>
                            <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#111827' }}>All Bookings</h3>
                        </div>

                        {bookings.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'white', borderRadius: '16px', border: '1px solid #f1f5f9' }}>
                                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
                                <div style={{ fontWeight: '700', color: '#111827', fontSize: '1.1rem', marginBottom: '0.5rem' }}>No bookings yet</div>
                                <div style={{ color: '#9ca3af', fontSize: '0.9rem' }}>New customer bookings will appear here automatically.</div>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.5rem' }}>
                                {bookings.map(booking => {
                                    const sc = statusColor(booking.status);
                                    const isNew = booking.status === 'BOOKED' && !booking.employee;
                                    const isChange = ['EDIT_REQUESTED', 'PENDING_REVIEW_AFTER_EDIT', 'CONFIRMED_BY_CUSTOMER'].includes(booking.status);
                                    return (
                                        <div key={booking._id} style={{ background: 'white', padding: '1.5rem', borderRadius: '14px', border: `1px solid ${isChange ? '#fecaca' : isNew ? '#fde68a' : '#f1f5f9'}`, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', position: 'relative', overflow: 'hidden' }}>
                                            {/* Left accent bar */}
                                            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px', background: isChange ? '#ef4444' : isNew ? '#f59e0b' : '#4f46e5', borderRadius: '14px 0 0 14px' }} />

                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', paddingLeft: '0.5rem' }}>
                                                <div>
                                                    <h4 style={{ margin: 0, color: '#111827', fontSize: '1rem' }}>{booking.eventTitle}</h4>
                                                    <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '2px' }}>#{booking._id.slice(-6).toUpperCase()}</div>
                                                </div>
                                                <span style={{ fontSize: '0.72rem', padding: '0.2rem 0.7rem', borderRadius: '20px', background: sc.bg, color: sc.color, fontWeight: '700', alignSelf: 'flex-start', whiteSpace: 'nowrap' }}>
                                                    {booking.status}
                                                </span>
                                            </div>

                                            <div style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '0.5rem', paddingLeft: '0.5rem' }}>
                                                📅 {new Date(booking.date).toLocaleDateString()} &nbsp;·&nbsp; 📍 {booking.venue || 'TBD'}
                                            </div>
                                            <div style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '1rem', paddingLeft: '0.5rem' }}>
                                                🛒 {booking.cart?.length || 0} service{booking.cart?.length !== 1 ? 's' : ''}
                                                {booking.totalAmount > 0 && <>&nbsp;·&nbsp; <strong style={{ color: '#4f46e5' }}>₹{booking.totalAmount.toLocaleString()}</strong></>}
                                            </div>

                                            {(() => {
                                                const isAssignedToMe = booking.employee && (booking.employee._id === user.id || booking.employee === user.id);
                                                const isAssignedToOther = booking.employee && !isAssignedToMe;
                                                const ownerName = isAssignedToOther ? (booking.employee.name || 'Another Employee') : null;

                                                if (!booking.employee) {
                                                    return (
                                                        <button onClick={() => handleAcceptBooking(booking._id)} style={{ width: '100%', padding: '0.6rem', background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '0.9rem' }}>
                                                            ✅ Accept Booking
                                                        </button>
                                                    );
                                                }

                                                if (isAssignedToOther) {
                                                    return (
                                                        <button disabled style={{ width: '100%', padding: '0.6rem', background: '#e5e7eb', color: '#9ca3af', border: '1px solid #d1d5db', borderRadius: '8px', cursor: 'not-allowed', fontWeight: '700', fontSize: '0.9rem' }}>
                                                            🔒 Claimed by {ownerName}
                                                        </button>
                                                    );
                                                }

                                                const isClosed = ['Completed', 'Cancelled', 'CONFIRMED_BY_CUSTOMER', 'FINAL_APPROVED'].includes(booking.status);
                                                return (
                                                    <button onClick={() => handleOpenManage(booking)} style={{ width: '100%', padding: '0.6rem', background: isClosed ? 'linear-gradient(135deg, #64748b, #94a3b8)' : 'linear-gradient(135deg, #4f46e5, #6366f1)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '0.9rem' }}>
                                                        {isClosed ? '👁️ View Details' : isChange ? '🔄 Review Change Request' : '⚙️ Manage'}
                                                    </button>
                                                );
                                            })()}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                ) : (
                    <div className="services-view" style={{ animation: 'fadeIn 0.5s ease-out' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', gap: '1rem' }}>
                            <div>
                                <button onClick={() => setView('overview')} style={{ background: '#f1f5f9', border: 'none', color: '#475569', padding: '0.6rem 1rem', borderRadius: '10px', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s', marginBottom: '0.5rem' }}>← Back to Dashboard</button>
                                <h3 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.025em' }}>
                                    Services Management {selectedEvent ? ` - ${selectedEvent.title}` : ''}
                                </h3>
                                <p style={{ margin: '0.5rem 0 0', color: '#64748b', fontSize: '0.95rem' }}>Found {services.length} active service configurations</p>
                            </div>
                        </div>

                        {SERVICE_TYPES.map(type => {
                            const typeServices = services.filter(s => s.type === type.id);
                            if (typeServices.length === 0) return null;

                            return (
                                <div key={type.id} style={{ marginBottom: '3rem' }}>
                                    <h4 style={{
                                        textTransform: 'uppercase',
                                        fontSize: '0.85rem',
                                        letterSpacing: '0.1em',
                                        color: '#94a3b8',
                                        fontWeight: '700',
                                        marginBottom: '1.25rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.75rem'
                                    }}>
                                        {type.label}
                                        <div style={{ flex: 1, height: '1px', background: 'linear-gradient(to right, #e2e8f0, transparent)' }}></div>
                                    </h4>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                                        {typeServices.map(service => (
                                            <div key={service._id} className="service-admin-card"
                                                style={{
                                                    background: 'white',
                                                    borderRadius: '16px',
                                                    padding: '1.5rem',
                                                    border: '1px solid #f1f5f9',
                                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
                                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                                    cursor: 'pointer',
                                                    position: 'relative',
                                                    overflow: 'hidden'
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.currentTarget.style.transform = 'translateY(-5px)';
                                                    e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
                                                    e.currentTarget.style.borderColor = '#e2e8f0';
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.transform = 'translateY(0)';
                                                    e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)';
                                                    e.currentTarget.style.borderColor = '#f1f5f9';
                                                }}
                                            >
                                                <div style={{ position: 'relative', zIndex: 1 }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                                        <h4 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '700', color: '#1e293b' }}>{service.title}</h4>
                                                        <span style={{
                                                            fontSize: '0.75rem',
                                                            background: '#f8fafc',
                                                            color: '#64748b',
                                                            padding: '0.25rem 0.6rem',
                                                            borderRadius: '6px',
                                                            fontWeight: '600',
                                                            border: '1px solid #e2e8f0'
                                                        }}>
                                                            {type.id}
                                                        </span>
                                                    </div>

                                                    <div style={{ marginBottom: '1.5rem' }}>
                                                    </div>

                                                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                                                        <button onClick={() => setEditingService(service)}
                                                            style={{
                                                                flex: 1,
                                                                padding: '0.675rem',
                                                                borderRadius: '10px',
                                                                background: '#eff6ff',
                                                                color: '#2563eb',
                                                                border: 'none',
                                                                fontWeight: '600',
                                                                cursor: 'pointer',
                                                                fontSize: '0.9rem',
                                                                transition: 'all 0.2s',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                gap: '0.5rem'
                                                            }}
                                                            onMouseEnter={e => e.currentTarget.style.background = '#dbeafe'}
                                                            onMouseLeave={e => e.currentTarget.style.background = '#eff6ff'}
                                                        >
                                                            <span>✏️</span> Edit
                                                        </button>
                                                        <button onClick={() => handleDeleteService(service._id)}
                                                            style={{
                                                                padding: '0.675rem',
                                                                borderRadius: '10px',
                                                                background: '#fff1f2',
                                                                color: '#e11d48',
                                                                border: 'none',
                                                                cursor: 'pointer',
                                                                transition: 'all 0.2s',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center'
                                                            }}
                                                            onMouseEnter={e => e.currentTarget.style.background = '#ffe4e6'}
                                                            onMouseLeave={e => e.currentTarget.style.background = '#fff1f2'}
                                                        >
                                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6" /></svg>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div >
    );
};

export default EmployeeDashboard;
