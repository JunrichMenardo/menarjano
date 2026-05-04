import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const Transactions = () => {
    const [transactions, setTransactions] = useState([]);
    const [products, setProducts] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        transaction_type: '',
        product_id: '',
        warehouse_id: '',
        date_from: '',
        date_to: '',
    });

    const { error } = useToast();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [transactionsRes, productsRes, warehousesRes] = await Promise.all([
                api.get('/transactions'),
                api.get('/products'),
                api.get('/warehouses-all'),
            ]);
            setTransactions(transactionsRes.data.data || []);
            setProducts(productsRes.data.data || []);
            setWarehouses(warehousesRes.data || []);
        } catch (err) {
            error('Failed to load transactions');
        } finally {
            setLoading(false);
        }
    };

    const handleFilter = async () => {
        try {
            const params = new URLSearchParams();
            if (filters.transaction_type) params.append('transaction_type', filters.transaction_type);
            if (filters.product_id) params.append('product_id', filters.product_id);
            if (filters.warehouse_id) params.append('warehouse_id', filters.warehouse_id);
            if (filters.date_from) params.append('date_from', filters.date_from);
            if (filters.date_to) params.append('date_to', filters.date_to);

            const response = await api.get(`/transactions?${params.toString()}`);
            setTransactions(response.data.data || []);
        } catch (err) {
            error('Failed to filter transactions');
        }
    };

    const handleExport = () => {
        const params = new URLSearchParams();
        if (filters.type) params.append('type', filters.type);
        if (filters.product_id) params.append('product_id', filters.product_id);
        if (filters.warehouse_id) params.append('warehouse_id', filters.warehouse_id);
        if (filters.date_from) params.append('date_from', filters.date_from);
        if (filters.date_to) params.append('date_to', filters.date_to);

        window.open(`/api/transactions-export?${params.toString()}`, '_blank');
    };

    if (loading) return <div className="loading">Loading transactions...</div>;

    return (
        <div>
            <div className="page-header">
                <div className="page-header__left">
                    <h1>Transactions</h1>
                    <p>View audit logs and stock movements</p>
                </div>
                <div className="page-header__right">
                    <button className="btn btn--secondary" onClick={handleExport}>
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 16, height: 16 }}>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Export CSV
                    </button>
                </div>
            </div>

            <div className="data-list">
                <div className="data-list__header">
                    <div className="data-list__filters" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.75rem', width: '100%' }}>
                        <select value={filters.transaction_type} onChange={(e) => setFilters({...filters, transaction_type: e.target.value})}>
                            <option value="">All Types</option>
                            <option value="purchase">Purchase</option>
                            <option value="sale">Sale</option>
                            <option value="adjustment">Adjustment</option>
                            <option value="transfer">Transfer</option>
                        </select>
                        <select value={filters.product_id} onChange={(e) => setFilters({...filters, product_id: e.target.value})}>
                            <option value="">All Products</option>
                            {products.map(p => <option key={p.id} value={p.id}>{p.product_name}</option>)}
                        </select>
                        <select value={filters.warehouse_id} onChange={(e) => setFilters({...filters, warehouse_id: e.target.value})}>
                            <option value="">All Warehouses</option>
                            {warehouses.map(w => <option key={w.id} value={w.id}>{w.warehouse_name}</option>)}
                        </select>
                        <input type="date" value={filters.date_from} onChange={(e) => setFilters({...filters, date_from: e.target.value})} placeholder="From" />
                        <input type="date" value={filters.date_to} onChange={(e) => setFilters({...filters, date_to: e.target.value})} placeholder="To" />
                        <button className="btn btn--secondary" onClick={handleFilter}>Filter</button>
                    </div>
                </div>

                <table className="table">
                    <thead>
                        <tr>
                            <th>Transaction Type</th>
                            <th>Product</th>
                            <th>Warehouse</th>
                            <th>User</th>
                            <th>Qty</th>
                            <th>Stock Before</th>
                            <th>Stock After</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.length === 0 ? (
                            <tr>
                                <td colSpan="8" className="table__empty">
                                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <p>No transactions found</p>
                                </td>
                            </tr>
                        ) : (
                            transactions.map((transaction) => (
                                <tr key={transaction.id}>
                                    <td>
                                        <span className={`status-badge ${
                                            transaction.transaction_type === 'purchase' ? 'status-badge--success' :
                                            transaction.transaction_type === 'sale' ? 'status-badge--danger' :
                                            transaction.transaction_type === 'adjustment' ? 'status-badge--warning' :
                                            'status-badge--info'
                                        }`}>
                                            {transaction.transaction_type}
                                        </span>
                                    </td>
                                    <td>{transaction.product?.product_name}</td>
                                    <td>{transaction.warehouse?.warehouse_name}</td>
                                    <td>{transaction.user?.name}</td>
                                    <td style={{ color: transaction.quantity > 0 ? '#10b981' : '#ef4444', fontWeight: 600 }}>
                                        {transaction.quantity > 0 ? `+${transaction.quantity}` : transaction.quantity}
                                    </td>
                                    <td>{transaction.stock_before}</td>
                                    <td>{transaction.stock_after}</td>
                                    <td>{new Date(transaction.created_at).toLocaleString()}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Transactions;
