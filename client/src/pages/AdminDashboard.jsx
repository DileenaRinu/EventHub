import { useEffect, useState } from 'react';
import API_URL from '../config';
import './Dashboard.css';
import { useNotification } from '../context/NotificationContext';
import UserTable from '../components/UserTable';
import { getDisplayableCustomization } from '../utils/formatters';
import ConfirmModal from '../components/ConfirmModal';

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [view, setView] = useState('users'); // 'users', 'bookings', 'packages'
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [assigneeId, setAssigneeId] = useState('');
    const [confirmPaymentBooking, setConfirmPaymentBooking] = useState(null);
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);



    // Setup for Selection
    const [allServices, setAllServices] = useState([]);
    const [allEvents, setAllEvents] = useState([]);

    const { notify } = useNotification();

    useEffect(() => {
        fetchUsers();
        fetchBookings();
        fetchServices();
        fetchEvents();

        // Real-time synchronization: Refresh bookings every 30 seconds
        const interval = setInterval(fetchBookings, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await fetch(`${API_URL}/api/auth/users`);
            const data = await response.json();
            setUsers(data);
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    const fetchBookings = async () => {
        try {
            const token = sessionStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/bookings`, {
                headers: { 'x-auth-token': token }
            });
            if (res.ok) {
                const data = await res.json();
                setBookings(data);

                // Calculate Revenue
                const rev = data
                    .filter(b => b.status === 'Approved' || b.status === 'Completed')
                    .reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);
                setTotalRevenue(rev);
            }
        } catch (err) {
            console.error("Failed to fetch bookings:", err);
        }
    };



    const fetchServices = async () => {
        try {
            const res = await fetch(`${API_URL}/api/services`);
            const data = await res.json();
            setAllServices(data);
        } catch (err) {
            console.error("Failed to fetch services:", err);
        }
    };

    const fetchEvents = async () => {
        try {
            const res = await fetch(`${API_URL}/api/events`);
            const data = await res.json();
            setAllEvents(data);
        } catch (err) {
            console.error("Failed to fetch events:", err);
        }
    };

    // --- Helper to extract options from service ---
    const getServiceOptions = (service) => {
        if (!service.customization) return [{ label: service.title, image: service.image, value: service.title }];

        const options = [];
        const c = service.customization;

        // Custom Logic based on seedData structure
        if (c.cuisines) {
            c.cuisines.forEach(cuisine => {
                options.push({ label: cuisine.name, image: cuisine.image, value: `${service.title}: ${cuisine.name}` });
            });
        } else if (c.types) {
            c.types.forEach(type => {
                options.push({ label: type.label, image: type.image, value: `${service.title}: ${type.label}` });
            });
            // Also add profiles if available? Might be too granular, stick to types for now or add them
            // Let's add profiles as distinct options if they exist and types don't cover everything
            // Actually, for Emcee, 'types' covers the main categories. 
        } else if (c.flavors) {
            c.flavors.forEach(flavor => {
                options.push({ label: flavor.name, image: flavor.image, value: `${service.title}: ${flavor.name}` });
            });
        } else if (c.themes) {
            c.themes.forEach(theme => {
                options.push({ label: theme, image: service.image, value: `${service.title}: ${theme}` }); // Use service image if no specific image
            });
        } else if (c.styles) {
            c.styles.forEach(style => {
                options.push({ label: style, image: service.image, value: `${service.title}: ${style}` });
            });
        } else if (c.options) {
            c.options.forEach(opt => {
                options.push({ label: opt, image: service.image, value: `${service.title}: ${opt}` });
            });
        } else {
            // Fallback
            options.push({ label: service.title, image: service.image, value: service.title });
        }
        return options;
    };


    // --- User Actions ---
    const handleApproveUser = async (id) => {
        try {
            const res = await fetch(`${API_URL}/api/auth/approve/${id}`, { method: 'PUT' });
            if (res.ok) { fetchUsers(); notify('User Approved', 'success'); }
        } catch (error) { console.error(error); notify('Error approving user', 'error'); }
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm('Are you sure you want to remove this user?')) return;
        try {
            const res = await fetch(`${API_URL}/api/auth/users/${id}`, { method: 'DELETE' });
            if (res.ok) { fetchUsers(); notify('User Removed', 'success'); }
        } catch (error) { console.error(error); notify('Error removing user', 'error'); }
    };

    const handleDenyUser = async (id) => {
        if (!window.confirm('Deny request? Account will be removed.')) return;
        try {
            const res = await fetch(`${API_URL}/api/auth/users/${id}`, { method: 'DELETE' });
            if (res.ok) { fetchUsers(); notify('Request Denied', 'success'); }
        } catch (error) { console.error(error); notify('Error denying user', 'error'); }
    };



    // --- Booking Actions ---
    const handleUpdateBookingStatus = async (status) => {
        if (!selectedBooking) return;
        try {
            const token = sessionStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/bookings/${selectedBooking._id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                body: JSON.stringify({ status })
            });
            if (res.ok) {
                notify(`Booking ${status}`, 'success');
                fetchBookings();
                setSelectedBooking(null);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpdatePaymentStatus = async (bookingId, paymentStatus) => {
        if (isProcessingPayment) return;
        setIsProcessingPayment(true);
        try {
            const token = sessionStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/bookings/${bookingId}/payment-status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                body: JSON.stringify({ paymentStatus })
            });

            if (res.ok) {
                notify(`Payment status updated to ${paymentStatus}`, 'success');
                fetchBookings();
                setSelectedBooking(null);
            } else {
                const data = await res.json();
                notify(data.msg || 'Failed to update payment', 'error');
            }
        } catch (err) {
            console.error(err);
            notify('Error updating payment status', 'error');
        } finally {
            setIsProcessingPayment(false);
        }
    };

    const handleAssignBooking = async () => {
        if (!selectedBooking || !assigneeId) return;
        try {
            const token = sessionStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/bookings/${selectedBooking._id}/assign`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                body: JSON.stringify({ employeeId: assigneeId })
            });

            if (res.ok) {
                notify('Employee Assigned', 'success');
                fetchBookings();
                setSelectedBooking(null);
                setAssigneeId('');
            } else {
                const data = await res.json();
                notify(data.msg || 'Failed to assign', 'error');
            }
        } catch (err) {
            console.error(err);
            notify('Error assigning booking', 'error');
        }
    };

    // Filter users
    const pendingEmployees = users.filter(u => u.role === 'employee' && !u.isApproved);
    const allOtherUsers = users.filter(u => !(u.role === 'employee' && !u.isApproved) && u.role !== 'admin');
    const eligibleEmployees = users.filter(u => u.role === 'employee' && u.isApproved);

    return (
        <>
            <div className="dashboard-page">
                <div className="container dashboard-container">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h2 className="dashboard-title">Admin Dashboard</h2>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button onClick={() => setView('users')} className={`btn-action ${view === 'users' ? '' : 'btn-secondary'}`}>Manage Users</button>
                            <button onClick={() => setView('bookings')} className={`btn-action ${view === 'bookings' ? '' : 'btn-secondary'}`}>View Bookings</button>

                        </div>
                    </div>

                    {/* KPI Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                        <div className="dashboard-card" style={{ textAlign: 'center', padding: '1.5rem' }}>
                            <h4 style={{ margin: '0 0 0.5rem 0', color: '#6b7280' }}>Total Bookings</h4>
                            <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0, color: '#3b82f6' }}>{bookings.length}</p>
                        </div>
                        <div className="dashboard-card" style={{ textAlign: 'center', padding: '1.5rem' }}>
                            <h4 style={{ margin: '0 0 0.5rem 0', color: '#6b7280' }}>Confirmed Revenue</h4>
                            <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0, color: '#10b981' }}>₹{totalRevenue.toLocaleString()}</p>
                        </div>

                    </div>

                    {/* Booking Details Modal */}
                    {selectedBooking && (
                        <div style={{
                            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                            background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center',
                            alignItems: 'center', zIndex: 1000
                        }}>
                            <div style={{
                                background: 'white',
                                borderRadius: '24px',
                                maxWidth: '1000px',
                                width: '95%',
                                maxHeight: '92vh',
                                overflow: 'hidden',
                                display: 'flex',
                                flexDirection: 'column',
                                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                            }} className="animate-fade-in">
                                {/* Premium Banner */}
                                <div style={{
                                    background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                                    padding: '2rem 2.5rem',
                                    color: 'white',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    position: 'relative'
                                }}>
                                    <button onClick={() => setSelectedBooking(null)} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem' }}>&times;</button>
                                    <div>
                                        <div style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', opacity: 0.6, letterSpacing: '0.1em', marginBottom: '0.5rem' }}>Management Console</div>
                                        <h2 style={{ margin: 0, fontSize: '2rem', fontWeight: '800', letterSpacing: '-0.02em' }}>{selectedBooking.eventTitle}</h2>
                                        <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95rem' }}>
                                                <span style={{ opacity: 0.7 }}>Booking ID:</span> <span style={{ fontWeight: '700', color: '#38bdf8' }}>#{selectedBooking._id.slice(-6).toUpperCase()}</span>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95rem' }}>
                                                <span style={{ opacity: 0.7 }}>Date:</span> <span style={{ fontWeight: '700' }}>{new Date(selectedBooking.date).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ display: 'inline-block', padding: '0.5rem 1rem', background: selectedBooking.status === 'Completed' ? '#059669' : '#3b82f6', borderRadius: '12px', fontSize: '0.85rem', fontWeight: '800', border: '1px solid rgba(255,255,255,0.1)' }}>
                                            {selectedBooking.status.toUpperCase()}
                                        </div>
                                        <div style={{ marginTop: '0.75rem', fontSize: '0.9rem', color: '#94a3b8' }}>
                                            Total: <span style={{ color: 'white', fontWeight: '800', fontSize: '1.25rem' }}>₹{selectedBooking.totalAmount?.toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ padding: '2.5rem', overflowY: 'auto', display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '2.5rem', background: '#f8fafc' }}>
                                    {/* Left Column: Client & Config */}
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                        {/* info Cards */}
                                        <div style={{ background: 'white', borderRadius: '20px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                                            <div style={{ padding: '1.25rem 1.5rem', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                                <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: '700', color: '#475569', textTransform: 'uppercase' }}>Booking Info</h4>
                                            </div>
                                            <div style={{ padding: '1.5rem' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                                    <div>
                                                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Client</label>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: '#eff6ff', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800' }}>{selectedBooking.user?.name?.charAt(0)}</div>
                                                            <div>
                                                                <div style={{ fontWeight: '700', color: '#1e293b' }}>{selectedBooking.user?.name}</div>
                                                                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{selectedBooking.user?.email}</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                                        <div>
                                                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Payment</label>
                                                            <div style={{ fontWeight: '700', color: selectedBooking.paymentStatus === 'Finished' ? '#10b981' : '#f59e0b', fontSize: '0.95rem' }}>
                                                                {selectedBooking.paymentStatus === 'Finished' ? '✓ Finished' : '⏳ Pending'}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Assigned Employee</label>
                                                            <div style={{ fontWeight: '700', color: '#1e293b', fontSize: '0.95rem' }}>
                                                                {selectedBooking.employee?.name || '--'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Cart List */}
                                        <div style={{ background: 'white', borderRadius: '20px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                                            <div style={{ padding: '1.25rem 1.5rem', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                                <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: '700', color: '#475569', textTransform: 'uppercase' }}>Service Inventory</h4>
                                            </div>
                                            <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                                                {selectedBooking.cart?.map((item, idx) => (
                                                    <div key={idx} style={{ padding: '1.25rem 1.5rem', borderBottom: idx === selectedBooking.cart.length - 1 ? 'none' : '1px solid #f1f5f9' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                                            <span style={{ fontWeight: '700', color: '#1e293b' }}>{item.service}</span>
                                                            <span style={{ color: '#6366f1', fontWeight: '700', fontSize: '0.9rem' }}>₹{item.price?.toLocaleString()}</span>
                                                        </div>
                                                        {item.customization && (
                                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                                                                {getDisplayableCustomization(item.customization).map(({ label, value }, kIdx) => (
                                                                    <span key={kIdx} style={{ fontSize: '0.7rem', color: '#64748b', background: '#f8fafc', padding: '0.15rem 0.5rem', borderRadius: '6px', border: '1px solid #f1f5f9' }}>
                                                                        <strong>{label}:</strong> {value}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right Column: History & Actions */}
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                        {/* Timeline Feed */}
                                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                            <div style={{ paddingBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#6366f1' }}></div>
                                                <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: '700', color: '#475569', textTransform: 'uppercase' }}>Event Timeline</h4>
                                            </div>
                                            <div style={{
                                                flex: 1, maxHeight: '400px', overflowY: 'auto', background: 'white',
                                                borderRadius: '20px', border: '1px solid #e2e8f0', padding: '1.5rem',
                                                display: 'flex', flexDirection: 'column', gap: '1.25rem'
                                            }}>
                                                {/* Initial Enquiry as Card */}
                                                {selectedBooking.customerNotes && (
                                                    <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                        <div style={{ fontSize: '0.7rem', fontWeight: '800', color: '#3b82f6', textTransform: 'uppercase', marginBottom: '0.4rem' }}>Original Brief (Customer)</div>
                                                        <p style={{ margin: 0, fontSize: '0.9rem', color: '#334155', lineHeight: '1.5' }}>{selectedBooking.customerNotes}</p>
                                                    </div>
                                                )}

                                                {/* Iteration Logs */}
                                                {selectedBooking.changeLog?.map((log, idx) => (
                                                    <div key={idx} style={{
                                                        position: 'relative', pl: '1.5rem',
                                                        borderLeft: `2px solid ${log.author === 'System' ? '#e2e8f0' : (log.author === 'Customer' ? '#6366f1' : '#10b981')}`,
                                                        paddingLeft: '1.25rem', marginBottom: '0.5rem'
                                                    }}>
                                                        <div style={{
                                                            position: 'absolute', left: '-6px', top: '0',
                                                            width: '10px', height: '10px', borderRadius: '50%',
                                                            background: log.author === 'System' ? '#cbd5e1' : (log.author === 'Customer' ? '#6366f1' : '#10b981')
                                                        }}></div>
                                                        <div style={{ fontSize: '0.7rem', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                                                            {log.author} • {new Date(log.timestamp).toLocaleDateString()}
                                                        </div>
                                                        <p style={{ margin: 0, fontSize: '0.85rem', color: '#475569' }}>{log.message}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Action Console */}
                                        <div style={{ background: '#1e293b', borderRadius: '24px', padding: '2rem', color: 'white' }}>
                                            <h4 style={{ margin: '0 0 1.5rem', fontSize: '1.1rem', fontWeight: '800', borderLeft: '4px solid #38bdf8', paddingLeft: '0.75rem' }}>Admin Console</h4>

                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

                                                {/* Payment Control */}
                                                <div>
                                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.75rem' }}>Payment Finalization</label>

                                                    {/* Confirmation Status Indicators */}
                                                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                                                        <span style={{
                                                            padding: '0.35rem 0.75rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700',
                                                            background: selectedBooking.customerConfirmed ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                            color: selectedBooking.customerConfirmed ? '#10b981' : '#ef4444',
                                                            border: `1px solid ${selectedBooking.customerConfirmed ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
                                                        }}>
                                                            {selectedBooking.customerConfirmed ? '✓' : '✗'} Customer
                                                        </span>
                                                        <span style={{
                                                            padding: '0.35rem 0.75rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700',
                                                            background: selectedBooking.employeeConfirmed ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                            color: selectedBooking.employeeConfirmed ? '#10b981' : '#ef4444',
                                                            border: `1px solid ${selectedBooking.employeeConfirmed ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
                                                        }}>
                                                            {selectedBooking.employeeConfirmed ? '✓' : '✗'} Employee
                                                        </span>
                                                    </div>

                                                    {selectedBooking.paymentStatus === 'Finished' ? (
                                                        <div style={{ width: '100%', padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '12px', textAlign: 'center', fontWeight: '800' }}>✓ Payment Finished</div>
                                                    ) : selectedBooking.customerConfirmed && selectedBooking.employeeConfirmed ? (
                                                        <button
                                                            onClick={() => setConfirmPaymentBooking(selectedBooking)}
                                                            disabled={isProcessingPayment}
                                                            style={{
                                                                width: '100%', padding: '1rem',
                                                                background: isProcessingPayment ? '#94a3b8' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                                                color: 'white',
                                                                border: 'none', borderRadius: '12px', fontWeight: '800',
                                                                cursor: isProcessingPayment ? 'not-allowed' : 'pointer', fontSize: '1rem',
                                                                boxShadow: isProcessingPayment ? 'none' : '0 4px 12px rgba(16, 185, 129, 0.3)',
                                                                transition: 'all 0.2s'
                                                            }}
                                                        >
                                                            {isProcessingPayment ? 'Processing...' : '✓ Payment Finishes'}
                                                        </button>
                                                    ) : (
                                                        <div style={{ width: '100%', padding: '1rem', background: '#f9fafb', color: '#9ca3af', border: '1px dashed #d1d5db', borderRadius: '12px', textAlign: 'center', fontSize: '0.85rem' }}>
                                                            Awaiting {!selectedBooking.customerConfirmed && !selectedBooking.employeeConfirmed ? 'customer & employee' : !selectedBooking.customerConfirmed ? 'customer' : 'employee'} confirmation
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Assignment */}
                                                <div>
                                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.75rem' }}>Shift Assignment</label>
                                                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                                                        <select
                                                            value={assigneeId}
                                                            onChange={e => setAssigneeId(e.target.value)}
                                                            style={{ flex: 1, padding: '0.75rem', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: 'white', outline: 'none' }}
                                                        >
                                                            <option value="" style={{ color: 'black' }}>Select Employee...</option>
                                                            {eligibleEmployees.map(emp => (
                                                                <option key={emp._id} value={emp._id} style={{ color: 'black' }}>{emp.name}</option>
                                                            ))}
                                                        </select>
                                                        <button onClick={handleAssignBooking} disabled={!assigneeId} style={{ padding: '0.75rem 1.5rem', background: assigneeId ? '#6366f1' : 'rgba(255,255,255,0.05)', color: 'white', border: 'none', borderRadius: '12px', fontWeight: '800', cursor: assigneeId ? 'pointer' : 'not-allowed' }}>Assign</button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <button onClick={() => setSelectedBooking(null)} style={{ padding: '0.75rem', background: 'transparent', border: '1px solid #e2e8f0', borderRadius: '12px', color: '#64748b', fontWeight: '700', cursor: 'pointer' }}>Close Console</button>
                                    </div>
                                </div>
                            </div>

                        </div>
                    )}

                    {view === 'users' ? (
                        <>
                            {pendingEmployees.length > 0 && (
                                <div className="dashboard-card" style={{ marginBottom: '2rem', border: '2px solid #e67e22' }}>
                                    <h3>⚠ Pending Employee Approvals</h3>
                                    <UserTable
                                        data={pendingEmployees}
                                        showActions={true}
                                        isPendingList={true}
                                        onApprove={handleApproveUser}
                                        onDeny={handleDenyUser}
                                    />
                                </div>
                            )}

                            <div className="dashboard-card">
                                <h3>All Registered Users</h3>
                                <UserTable
                                    data={allOtherUsers}
                                    showActions={true}
                                    isPendingList={false}
                                    onDelete={handleDeleteUser}
                                />
                            </div>
                        </>
                    ) : (
                        <div className="dashboard-card">
                            <h3>All Bookings</h3>
                            <div className="table-responsive">
                                <table className="user-table">
                                    <thead>
                                        <tr>
                                            <th>Event</th>
                                            <th>Date</th>
                                            <th>Customer</th>
                                            <th>Status</th>
                                            <th>Payment</th>
                                            <th>Amount</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {bookings.length > 0 ? (
                                            bookings.map(booking => (
                                                <tr key={booking._id}>
                                                    <td style={{ fontWeight: '500' }}>{booking.eventTitle}</td>
                                                    <td>{new Date(booking.date).toLocaleDateString()}</td>
                                                    <td>
                                                        <div>{booking.user?.name || 'Unknown'}</div>
                                                        <div style={{ fontSize: '0.8rem', color: '#666' }}>{booking.user?.email}</div>
                                                    </td>
                                                    <td>
                                                        <span className={`status ${booking.status?.toLowerCase().replace(' ', '-')}`}
                                                            style={{
                                                                padding: '0.25rem 0.75rem',
                                                                borderRadius: '9999px',
                                                                fontSize: '0.85rem',
                                                                backgroundColor: booking.status === 'Approved' ? '#def7ec' :
                                                                    booking.status === 'Quote Sent' ? '#e0e7ff' :
                                                                        booking.status === 'Awaiting Customer Approval' ? '#fff7ed' :
                                                                            booking.status === 'Changes Requested' ? '#fef3c7' :
                                                                                booking.status === 'Completed' ? '#ecfdf5' : '#f3f4f6',
                                                                color: booking.status === 'Approved' ? '#03543f' :
                                                                    booking.status === 'Quote Sent' ? '#4338ca' :
                                                                        booking.status === 'Awaiting Customer Approval' ? '#c2410c' :
                                                                            booking.status === 'Changes Requested' ? '#92400e' :
                                                                                booking.status === 'Completed' ? '#065f46' : '#374151'
                                                            }}>
                                                            {booking.status}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <span style={{
                                                            fontSize: '0.85rem', fontWeight: 'bold',
                                                            color: booking.paymentStatus === 'Finished' ? '#10b981' : '#f59e0b'
                                                        }}>
                                                            {booking.paymentStatus || 'Pending'}
                                                        </span>
                                                    </td>
                                                    <td style={{ fontWeight: 'bold' }}>₹{booking.totalAmount?.toLocaleString() || '0'}</td>
                                                    <td>
                                                        <button
                                                            onClick={() => setSelectedBooking(booking)}
                                                            className="btn-action"
                                                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', background: '#6366f1', color: 'white' }}
                                                        >
                                                            View Details
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No bookings found.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <ConfirmModal
                isOpen={!!confirmPaymentBooking}
                onClose={() => setConfirmPaymentBooking(null)}
                onConfirm={() => {
                    handleUpdatePaymentStatus(confirmPaymentBooking._id, 'Finished');
                    setConfirmPaymentBooking(null);
                }}
                title="Finalize Payment"
                message="Marking payment as finished will permanently CLOSE this booking for all edits. Proceed?"
                confirmText="Yes, Finish Payment"
            />
        </>
    );
};

export default AdminDashboard;
