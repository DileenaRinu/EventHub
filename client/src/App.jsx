import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';
import { NotificationProvider } from './context/NotificationContext';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

function App() {
  return (
    <NotificationProvider>
      <Router>
        <div className="app">
          <Routes>
            {/* Public Routes with Standard Navbar */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>

            {/* Dashboard Routes with Dashboard Navbar */}
            <Route element={<DashboardLayout />}>
              <Route path="/admin-dashboard" element={<AdminDashboard />} />
              <Route path="/customer-dashboard" element={<CustomerDashboard />} />
              <Route path="/employee-dashboard" element={<EmployeeDashboard />} />
            </Route>
          </Routes>
        </div>
      </Router>
    </NotificationProvider>
  );
}

export default App;
