import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');

    if (!accessToken || !refreshToken) {
        // User not authenticated, redirect to login page
        return <Navigate to="/" replace />;
    }

    // User authenticated, render the protected content
    return children ? children : <Outlet />;
};

export default ProtectedRoute; 