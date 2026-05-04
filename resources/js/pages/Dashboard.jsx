import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

// Simple Calendar Component
const Calendar = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
    const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

    const isToday = (day) => {
        const today = new Date();
        return day === today.getDate() &&
               month === today.getMonth() &&
               year === today.getFullYear();
    };

    const isSelected = (day) => {
        return day === selectedDate.getDate() &&
               month === selectedDate.getMonth() &&
               year === selectedDate.getFullYear();
    };

    const days = [];
    // Empty cells before first day
    for (let i = 0; i < firstDay; i++) {
        days.push(<div key={`empty-${i}`} style={{ padding: '0.5rem' }} />);
    }
    // Days of month
    for (let day = 1; day <= daysInMonth; day++) {
        days.push(
            <button
                key={day}
                onClick={() => setSelectedDate(new Date(year, month, day))}
                style={{
                    padding: '0.5rem',
                    border: 'none',
                    background: isSelected(day) ? '#3b82f6' : isToday(day) ? '#dbeafe' : 'transparent',
                    color: isSelected(day) ? 'white' : isToday(day) ? '#1d4ed8' : '#374151',
                    borderRadius: '0.375rem',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    fontWeight: isToday(day) || isSelected(day) ? 600 : 400,
                }}
            >
                {day}
            </button>
        );
    }

    return (
        <div className="card" style={{ height: 'fit-content' }}>
            <div className="card__header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button onClick={prevMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem' }}>
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 20, height: 20, color: '#64748b' }}>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <h3 className="card__title" style={{ margin: 0, fontSize: '1rem' }}>
                    {monthNames[month]} {year}
                </h3>
                <button onClick={nextMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem' }}>
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 20, height: 20, color: '#64748b' }}>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                </button>
            </div>
            <div className="card__body" style={{ padding: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.25rem', marginBottom: '0.5rem' }}>
                    {daysOfWeek.map(day => (
                        <div key={day} style={{ textAlign: 'center', fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', padding: '0.25rem' }}>
                            {day}
                        </div>
                    ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.25rem' }}>
                    {days}
                </div>
            </div>
            <div className="card__footer" style={{ textAlign: 'center', color: '#6b7280', fontSize: '0.875rem' }}>
                Selected: {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
        </div>
    );
};

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [recentTransactions, setRecentTransactions] = useState([]);
    const [lowStock, setLowStock] = useState([]);
    const [loading, setLoading] = useState(true);
    const { error } = useToast();

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [statsRes, transactionsRes, lowStockRes] = await Promise.all([
                api.get('/dashboard/stats'),
                api.get('/dashboard/recent-transactions'),
                api.get('/dashboard/low-stock'),
            ]);

            setStats(statsRes.data);
            setRecentTransactions(transactionsRes.data);
            setLowStock(lowStockRes.data);
        } catch (err) {
            error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="loading">Loading dashboard...</div>;
    }

    return (
        <div className="dashboard-page">
            <div className="page-header">
                <div className="page-header__left">
                    <h1>Dashboard</h1>
                    <p>Overview of your inventory management system</p>
                </div>
            </div>

            <div className="dashboard-page__stats">
                <div className="stat-card">
                    <div className="stat-card__icon stat-card__icon--primary">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                    </div>
                    <div className="stat-card__content">
                        <div className="stat-card__label">Total Products</div>
                        <div className="stat-card__value">{stats?.total_products || 0}</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-card__icon stat-card__icon--success">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <div className="stat-card__content">
                        <div className="stat-card__label">Today's Sales</div>
                        <div className="stat-card__value">${(stats?.today_sales || 0).toLocaleString()}</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-card__icon stat-card__icon--warning">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <div className="stat-card__content">
                        <div className="stat-card__label">Low Stock Items</div>
                        <div className="stat-card__value">{stats?.low_stock_count || 0}</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-card__icon stat-card__icon--danger">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                    </div>
                    <div className="stat-card__content">
                        <div className="stat-card__label">Pending Orders</div>
                        <div className="stat-card__value">{(stats?.pending_purchases || 0) + (stats?.pending_sales || 0)}</div>
                    </div>
                </div>
            </div>

            <div className="dashboard-page__tables">
                <Calendar />

                <div className="dashboard-page__table">
                    <div className="dashboard-page__table-header">
                        <h3 className="dashboard-page__table-title">Low Stock Alert</h3>
                        <Link to="/products" className="dashboard-page__table-link">View All</Link>
                    </div>
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>SKU</th>
                                <th>Stock</th>
                                <th>Reorder Level</th>
                            </tr>
                        </thead>
                        <tbody>
                            {lowStock.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="table__empty">
                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <p>No low stock items</p>
                                    </td>
                                </tr>
                            ) : (
                                lowStock.slice(0, 5).map((product) => (
                                    <tr key={product.id}>
                                        <td>{product.name}</td>
                                        <td>{product.sku}</td>
                                        <td>
                                            <span className="status-badge status-badge--danger">
                                                {product.total_stock || 0}
                                            </span>
                                        </td>
                                        <td>{product.reorder_level}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="dashboard-page__table">
                    <div className="dashboard-page__table-header">
                        <h3 className="dashboard-page__table-title">Recent Transactions</h3>
                        <Link to="/transactions" className="dashboard-page__table-link">View All</Link>
                    </div>
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Type</th>
                                <th>Product</th>
                                <th>Warehouse</th>
                                <th>Qty</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentTransactions.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="table__empty">
                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        <p>No recent transactions</p>
                                    </td>
                                </tr>
                            ) : (
                                recentTransactions.map((transaction) => (
                                    <tr key={transaction.id}>
                                        <td>
                                            <span className={`status-badge status-badge--${
                                                transaction.type === 'purchase' ? 'success' :
                                                transaction.type === 'sale' ? 'info' :
                                                transaction.type === 'adjustment' ? 'warning' : 'danger'
                                            }`}>
                                                {transaction.type}
                                            </span>
                                        </td>
                                        <td>{transaction.product?.name}</td>
                                        <td>{transaction.warehouse?.name}</td>
                                        <td>{transaction.quantity > 0 ? `+${transaction.quantity}` : transaction.quantity}</td>
                                        <td>{new Date(transaction.created_at).toLocaleDateString()}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
