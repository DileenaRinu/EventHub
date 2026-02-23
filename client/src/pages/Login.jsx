import React, { useState, useEffect } from 'react';
import API_URL from '../config';
import { Link, useNavigate } from 'react-router-dom';
import { useNotification } from '../context/NotificationContext';
import './Auth.css';

const Login = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const { notify } = useNotification();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    useEffect(() => {
        const user = JSON.parse(sessionStorage.getItem('user') || 'null');
        if (user && user.role) {
            if (user.role === 'admin') navigate('/admin-dashboard');
            else if (user.role === 'employee') navigate('/employee-dashboard');
            else navigate('/customer-dashboard');
        }
    }, [navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(`${API_URL}/api/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (response.ok) {
                // Store token and user data in sessionStorage only (clears on browser close)
                sessionStorage.setItem('token', result.token);
                sessionStorage.setItem('user', JSON.stringify(result.user));

                notify("Login Successful", "success");
                // Redirect based on role
                if (result.user.role === 'admin') {
                    navigate('/admin-dashboard');
                } else if (result.user.role === 'employee') {
                    navigate('/employee-dashboard');
                } else {
                    navigate('/customer-dashboard');
                }
            } else {
                notify(result.message || 'Login failed', "error");
            }
        } catch (error) {
            console.error('Error:', error);
            notify('Server error. Please ensure the backend is running.', "error");
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-card">
                    <h2 className="auth-title">Welcome Back</h2>
                    <p className="auth-subtitle">Login to access your account</p>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="email">Email Address</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <button type="submit" className="btn-auth">Login</button>
                    </form>

                    <p className="auth-footer">
                        Don't have an account? <Link to="/register">Register</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
