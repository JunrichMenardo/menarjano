import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';

// Pages
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Products from '../pages/Products';
import Categories from '../pages/Categories';
import Suppliers from '../pages/Suppliers';
import Warehouses from '../pages/Warehouses';
import Inventory from '../pages/Inventory';
import Purchases from '../pages/Purchases';
import Sales from '../pages/Sales';
import Transactions from '../pages/Transactions';
import AccountSettings from '../pages/AccountSettings';
import Archives from '../pages/Archives';

// Private Route wrapper component
const PrivateRoute = ({ children, requiredRole = null }) => {
    const { isAuthenticated, user, loading } = useAuth();

    if (loading) {
        return (
            <div className="loading">
                <div>Loading...</div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (requiredRole && user?.role !== requiredRole) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
};

// Public Route wrapper (redirects authenticated users)
const PublicRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <div className="loading">
                <div>Loading...</div>
            </div>
        );
    }

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
};

const Routers = () => {
    return (
        <Routes>
            {/* Public Routes */}
            <Route
                path="/login"
                element={
                    <PublicRoute>
                        <Login />
                    </PublicRoute>
                }
            />

            {/* Protected Routes with Layout */}
            <Route
                path="/"
                element={
                    <PrivateRoute>
                        <Layout />
                    </PrivateRoute>
                }
            >
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="products" element={<Products />} />
                <Route path="categories" element={<Categories />} />
                <Route path="suppliers" element={<Suppliers />} />
                <Route path="warehouses" element={<Warehouses />} />
                <Route path="inventory" element={<Inventory />} />
                <Route path="purchases" element={<Purchases />} />
                <Route path="sales" element={<Sales />} />
                <Route path="transactions" element={<Transactions />} />
                <Route path="account-settings" element={<AccountSettings />} />
                <Route path="archives" element={<Archives />} />
            </Route>

            {/* 404 Not Found */}
            <Route
                path="*"
                element={
                    <div className="not-found">
                        <svg className="not-found__icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h1 className="not-found__title">404</h1>
                        <p className="not-found__text">Page not found</p>
                        <a href="/dashboard" className="btn btn--primary">Go to Dashboard</a>
                    </div>
                }
            />
        </Routes>
    );
};

export default Routers;
