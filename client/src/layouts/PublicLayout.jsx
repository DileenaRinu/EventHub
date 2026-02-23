import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';

const PublicLayout = () => {
    return (
        <>
            <Navbar />
            <div style={{ paddingTop: '80px' }}> {/* Add padding to account for fixed navbar */}
                <Outlet />
            </div>
        </>
    );
};

export default PublicLayout;
