import React from 'react';
import { Outlet } from 'react-router-dom';
import DashboardNavbar from '../components/DashboardNavbar';

const DashboardLayout = () => {
    return (
        <>
            <DashboardNavbar />
            <div style={{ paddingTop: '20px', minHeight: 'calc(100vh - 80px)', background: '#f9fafb' }}>
                <Outlet />
            </div>
        </>
    );
};

export default DashboardLayout;
