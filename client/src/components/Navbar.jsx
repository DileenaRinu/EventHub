import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ConfirmModal from './ConfirmModal';
import './Navbar.css';

const Navbar = () => {

    const location = useLocation();
    const navigate = useNavigate();

    const [isOpen, setIsOpen] = useState(false);
    // Parse user safely. If 'null' string is stored, JSON.parse('null') returns null, which is correct.
    // However, if the item key doesn't exist, it returns null.
    // The previous logic `... || 'null'` force it to string 'null' which parses to null.
    // But if there's any edge case where it evaluates to truthy, we should double check.
    // Actually, looking at the previous code: `JSON.parse(... || 'null')`
    // If local/session is empty, it parses 'null' -> null. user is null. Correct.
    // If local has string "null" (literal), it parses "null" -> "null" string? No, JSON.parse("null") is null.
    // Wait, if I do JSON.parse("{\"name\":...}"), I get object.
    // If I do JSON.parse("null"), I get null.
    // The issue might be that user variable is somehow set to something truthy.
    // Let's make it more robust.
    const [user, setUser] = useState(null);

    React.useEffect(() => {
        try {
            const storedUser = sessionStorage.getItem('user');
            if (storedUser && storedUser !== 'undefined' && storedUser !== 'null') {
                const parsedUser = JSON.parse(storedUser);
                // Check if user object has actual content (e.g. email or id)
                if (parsedUser && (parsedUser.email || parsedUser.id || parsedUser.role)) {
                    setUser(parsedUser);
                } else {
                    // Start as null if object is empty or invalid
                    setUser(null);
                }
            }
        } catch (e) {
            console.error("Failed to parse user", e);
            setUser(null);
        }
    }, [location]);


    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    const handleLogoutClick = () => {
        setShowLogoutConfirm(true);
    };

    const handleLogoutConfirm = () => {
        sessionStorage.clear();
        localStorage.clear();
        // Force reload to clear all states
        window.location.href = '/login';
    };

    const handleLogoutCancel = () => {
        setShowLogoutConfirm(false);
    };

    const handleNavClick = (e, targetId) => {
        e.preventDefault();
        setIsOpen(false); // Close mobile menu

        if (location.pathname === '/') {
            // If already on Home, scroll smoothly
            const element = document.getElementById(targetId);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        } else {
            // If on another page, navigate home then scroll (simple nav for now)
            navigate('/', { replace: true });
            // Timeout to allow navigation to complete before scrolling
            setTimeout(() => {
                const element = document.getElementById(targetId);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth' });
                }
            }, 100);
        }
    };

    // Helper for Home link specifically
    const handleHomeClick = (e) => {
        if (location.pathname === '/') {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setIsOpen(false);
        }
        // Else let the Link component handle navigation
    };

    return (
        <nav className="navbar">
            <div className="container navbar-container">
                <Link to="/" className="logo" onClick={handleHomeClick}>
                    Event<span className="logo-accent">Hub</span>
                </Link>

                <div className={`nav-links ${isOpen ? 'active' : ''}`}>
                    <Link to="/" className="nav-link" onClick={handleHomeClick}>Home</Link>
                    <a href="#services" className="nav-link" onClick={(e) => handleNavClick(e, 'services')}>Services</a>
                    <a href="#about" className="nav-link" onClick={(e) => handleNavClick(e, 'about')}>About</a>
                    <a href="#contact" className="nav-link" onClick={(e) => handleNavClick(e, 'contact')}>Contact</a>
                    {user?.role && (
                        <Link
                            to={user.role === 'admin' ? '/admin-dashboard' : user.role === 'employee' ? '/employee-dashboard' : '/customer-dashboard'}
                            className="nav-link"
                            onClick={() => setIsOpen(false)}
                        >
                            Dashboard
                        </Link>
                    )}
                    <div className="auth-buttons">
                        {user && user.role ? (
                            <button onClick={handleLogoutClick} className="btn btn-login" style={{ cursor: 'pointer' }}>
                                Logout ({user.role})
                            </button>
                        ) : (
                            <Link to="/login" className="btn btn-login" onClick={() => setIsOpen(false)}>Login</Link>
                        )}
                    </div>
                </div>

                <button className="mobile-menu-btn" onClick={() => setIsOpen(!isOpen)}>
                    <span className="bar"></span>
                    <span className="bar"></span>
                    <span className="bar"></span>
                </button>
            </div>

            <ConfirmModal
                isOpen={showLogoutConfirm}
                onClose={handleLogoutCancel}
                onConfirm={handleLogoutConfirm}
                title="Confirm Logout"
                message="Are you sure you want to log out of your account?"
            />
        </nav>
    );
};

export default Navbar;
