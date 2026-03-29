import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const ProtectedRoute = ({ children }) => {
    const { user } = useAuth();

    if (!user) {
        // User not logged in, redirect to login
        return <Navigate to="/login" replace />;
    }

    // Allow through
    return children;
};
