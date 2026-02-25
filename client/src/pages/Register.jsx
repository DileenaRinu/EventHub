import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import API_URL from '../config';
import { useNotification } from '../context/NotificationContext';
import './Auth.css';

const Register = () => {
    const [role, setRole] = useState('customer'); // Default role
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        contactNumber: '',
        age: '',
        aadhaarNumber: '',
        password: '',
        confirmPassword: '',
        passportImage: null
    });
    const [isUploading, setIsUploading] = useState(false);

    const { notify } = useNotification();

    const handleChange = (e) => {
        if (e.target.name === 'passportImage') {
            setFormData({ ...formData, passportImage: e.target.files[0] });
        } else {
            setFormData({ ...formData, [e.target.name]: e.target.value });
        }
    };

    const handleRoleChange = (selectedRole) => {
        setRole(selectedRole);
        // Optional: clear specific fields when switching?
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Basic validation
        if (formData.password !== formData.confirmPassword) {
            notify("Passwords do not match!", "error");
            return;
        }

        let passportImagePath = undefined;

        try {
            if (role === 'employee' && formData.passportImage) {
                setIsUploading(true);
                const uploadFormData = new FormData();
                uploadFormData.append('image', formData.passportImage);

                const uploadRes = await fetch(`${API_URL}/api/upload`, {
                    method: 'POST',
                    body: uploadFormData
                });

                if (!uploadRes.ok) throw new Error('Image upload failed');
                const uploadResult = await uploadRes.json();
                passportImagePath = uploadResult.filePath;
            }

            const data = {
                name: formData.name,
                email: formData.email,
                password: formData.password,
                contactNumber: formData.contactNumber,
                role: role,
                age: role === 'employee' ? formData.age : undefined,
                aadhaarNumber: role === 'employee' ? formData.aadhaarNumber : undefined,
                passportImage: passportImagePath
            };

            const response = await fetch(`${API_URL}/api/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                console.log('Registration successful:', result.message);

                // Store Key & User for Auto-Login (session only)
                sessionStorage.setItem('token', result.token);
                sessionStorage.setItem('user', JSON.stringify(result.user));

                notify("Registration Successful!", "success");
                // Direct Redirect to Dashboard based on Role
                if (role === 'customer') {
                    window.location.href = '/customer-dashboard';
                } else if (role === 'employee') {
                    window.location.href = '/employee-dashboard';
                }
            } else {
                notify(result.message || 'Registration failed', "error");
            }
        } catch (error) {
            console.error('Error:', error);
            notify(error.message || 'Server error. Please ensure the backend is running.', "error");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="auth-page classic-bg">
            <div className="auth-container classic-container">

                <div className="role-selector">
                    <button
                        className={`role-btn ${role === 'customer' ? 'active' : ''}`}
                        onClick={() => handleRoleChange('customer')}
                    >
                        I am a Customer
                    </button>
                    <button
                        className={`role-btn ${role === 'employee' ? 'active' : ''}`}
                        onClick={() => handleRoleChange('employee')}
                    >
                        I am an Employee
                    </button>
                </div>

                <div className="auth-card classic-card">
                    <h2 className="auth-title">
                        {role === 'customer' ? 'Customer Registration' : 'Employee Registration'}
                    </h2>
                    <p className="auth-subtitle">Create your account to get started</p>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="name">Full Name</label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                placeholder="Enter your full name"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email Address</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                placeholder="Enter your email"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="contactNumber">Contact Number</label>
                            <input
                                type="tel"
                                id="contactNumber"
                                name="contactNumber"
                                placeholder="Enter contact number"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* Employee Specific Fields */}
                        {role === 'employee' && (
                            <>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="age">Age</label>
                                        <input
                                            type="number"
                                            id="age"
                                            name="age"
                                            placeholder="Age"
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="aadhaarNumber">Aadhaar Number</label>
                                        <input
                                            type="text"
                                            id="aadhaarNumber"
                                            name="aadhaarNumber"
                                            placeholder="12-digit Aadhaar"
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="passportImage">Passport Size Image</label>
                                    <input
                                        type="file"
                                        id="passportImage"
                                        name="passportImage"
                                        accept="image/*"
                                        onChange={handleChange}
                                        required
                                    />
                                    <small className="form-text">Please upload a clear face photo</small>
                                </div>
                            </>
                        )}

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                placeholder="Create a password"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="confirmPassword">Confirm Password</label>
                            <input
                                type="password"
                                id="confirmPassword"
                                name="confirmPassword"
                                placeholder="Confirm your password"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <button type="submit" className="btn-auth btn-classic" disabled={isUploading}>
                            {isUploading ? 'Uploading...' : (role === 'customer' ? 'Register as Customer' : 'Submit for Approval')}
                        </button>
                    </form>

                    <p className="auth-footer">
                        Already have an account? <Link to="/login">Login here</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
