import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ConfirmModal from './ConfirmModal';
import './Navbar.css'; // Reusing Navbar styles for consistency, or we can make a new one

const DashboardNavbar = () => {
    const navigate = useNavigate();
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    // Parse user safely
    const user = (() => {
        try {
            return JSON.parse(sessionStorage.getItem('user') || 'null');
        } catch {
            return null;
        }
    })();

    const handleLogoutClick = () => {
        setShowLogoutConfirm(true);
    };

    const handleLogoutConfirm = () => {
        sessionStorage.clear();
        localStorage.clear();
        window.location.href = '/login';
    };

    const handleLogoutCancel = () => {
        setShowLogoutConfirm(false);
    };

    return (
        <nav className="navbar" style={{ position: 'sticky', top: 0 }}>
            <div className="container navbar-container">
                <Link
                    to={user?.role === 'admin' ? '/admin-dashboard' : user?.role === 'employee' ? '/employee-dashboard' : user?.role === 'customer' ? '/customer-dashboard' : '/'}
                    className="logo"
                >
                    Event<span className="logo-accent">Hub</span>
                    <span style={{ fontSize: '0.8rem', marginLeft: '0.5rem', color: '#9ca3af', fontWeight: 'normal' }}>
                        | Dashboard
                    </span>
                </Link>

                <div className="nav-links active" style={{ position: 'static', transform: 'none', background: 'transparent', padding: 0, height: 'auto', border: 'none', opacity: 1 }}>
                    <div className="auth-buttons" style={{ margin: 0 }}>
                        <span style={{ color: 'white', marginRight: '1rem', alignSelf: 'center' }}>
                            {user?.name ? `Hi, ${user.name}` : ''}
                        </span>
                        <button onClick={handleLogoutClick} className="btn btn-login" style={{ cursor: 'pointer' }}>
                            Logout
                        </button>
                    </div>
                </div>
            </div>

            <ConfirmModal
                isOpen={showLogoutConfirm}
                onClose={handleLogoutCancel}
                onConfirm={handleLogoutConfirm}
                title="Confirm Logout"
                message="Are you sure you want to log out?"
            />
        </nav>
    );
};

export default DashboardNavbar;
