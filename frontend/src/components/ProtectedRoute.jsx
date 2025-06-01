import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import Layout from './Layout';

function ProtectedRoute({ children }) {
    const location = useLocation();
    const accessToken = localStorage.getItem('accessToken');

    if (!accessToken) {
        return <Navigate to="/" state={{ from: location }} replace />;
    }

    return <Layout>{children}</Layout>;
}

export default ProtectedRoute; 