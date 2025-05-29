import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('token');

    if (!token) {
        // User not authenticated, redirect to login page
        return <Navigate to="/" replace />;
    }

    // User authenticated, render the protected content
    return children ? children : <Outlet />;
};

export default ProtectedRoute; 