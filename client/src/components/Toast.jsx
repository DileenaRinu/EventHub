import React, { useEffect, useState } from 'react';
import './Toast.css';

const Toast = ({ id, message, type = 'info', onClose, duration = 3000 }) => {
    const [isExiting, setIsExiting] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            handleClose();
        }, duration);

        return () => clearTimeout(timer);
    }, [duration]);

    const handleClose = () => {
        setIsExiting(true);
        setTimeout(() => {
            onClose(id);
        }, 300); // Match animation duration
    };

    return (
        <div className={`toast ${type} ${isExiting ? 'exiting' : ''}`}>
            <div className="toast-content">
                <div className="toast-title">{type}</div>
                <div className="toast-message">{message}</div>
            </div>
            <button className="toast-close" onClick={handleClose}>×</button>
        </div>
    );
};

export default Toast;
