import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const Sales = () => {
    const [sales, setSales] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [viewingSale, setViewingSale] = useState(null);

    const [formData, setFormData] = useState({
        product_id: '',
        warehouse_id: '',
        quantity: '',
        sale_price: '',
        sale_date: new Date().toISOString().split('T')[0],
    });

    const { success, error } = useToast();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [salesRes, warehousesRes, productsRes] = await Promise.all([
                api.get('/sales'),
                api.get('/warehouses-all'),
                api.get('/products'),
            ]);
            setSales(salesRes.data.data || []);
            setWarehouses(warehousesRes.data || []);
            setProducts(productsRes.data.data || []);
        } catch (err) {
            error('Failed to load sales');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/sales', formData);
            success('Sale recorded successfully');
            setShowModal(false);
            resetForm();
            fetchData();
        } catch (err) {
            error(err.response?.data?.message || 'Failed to create sale');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this sale? This will revert inventory.')) return;
        try {
            await api.delete(`/sales/${id}`);
            success('Sale deleted successfully');
            fetchData();
        } catch (err) {
            error('Failed to delete sale');
        }
    };

    const resetForm = () => {
        setFormData({
            product_id: '',
            warehouse_id: '',
            quantity: '',
            sale_price: '',
            sale_date: new Date().toISOString().split('T')[0],
        });
    };

    if (loading) return <div className="loading">Loading sales...</div>;

    return (
        <div>
            <div className="page-header">
                <div className="page-header__left">
                    <h1>Sales</h1>
                    <p>Manage sales transactions</p>
                </div>
                <div className="page-header__right">
                    <button className="btn btn--primary" onClick={() => { resetForm(); setShowModal(true); }}>
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 16, height: 16 }}>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        New Sale
                    </button>
                </div>
            </div>

            <div className="data-list">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Warehouse</th>
                            <th>Qty</th>
                            <th>Sale Price</th>
                            <th>Total</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sales.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="table__empty">
                                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <p>No sales found</p>
                                </td>
                            </tr>
                        ) : (
                            sales.map((sale) => (
                                <tr key={sale.id}>
                                    <td>{sale.product?.product_name}</td>
                                    <td>{sale.warehouse?.warehouse_name}</td>
                                    <td>{sale.quantity}</td>
                                    <td>${sale.sale_price}</td>
                                    <td>${(sale.quantity * sale.sale_price).toLocaleString()}</td>
                                    <td>{new Date(sale.sale_date).toLocaleDateString()}</td>
                                    <td>
                                        <div className="table__actions">
                                            <button className="table__action-btn table__action-btn--edit" onClick={() => setViewingSale(sale)} title="View">
                                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                            </button>
                                            <button className="table__action-btn table__action-btn--delete" onClick={() => handleDelete(sale.id)} title="Delete">
                                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Create Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal__header">
                            <h3 className="modal__title">New Sale</h3>
                            <button className="modal__close" onClick={() => setShowModal(false)}>
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal__body">
                                <div className="form__row">
                                    <div className="form__group">
                                        <label className="form__label form__label--required">Product</label>
                                        <select className="form__select" value={formData.product_id} onChange={(e) => setFormData({...formData, product_id: e.target.value})} required>
                                            <option value="">Select Product</option>
                                            {products.map(p => <option key={p.id} value={p.id}>{p.product_name}</option>)}
                                        </select>
                                    </div>
                                    <div className="form__group">
                                        <label className="form__label form__label--required">Warehouse</label>
                                        <select className="form__select" value={formData.warehouse_id} onChange={(e) => setFormData({...formData, warehouse_id: e.target.value})} required>
                                            <option value="">Select Warehouse</option>
                                            {warehouses.map(w => <option key={w.id} value={w.id}>{w.warehouse_name}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div className="form__row">
                                    <div className="form__group">
                                        <label className="form__label form__label--required">Sale Date</label>
                                        <input className="form__input" type="date" value={formData.sale_date} onChange={(e) => setFormData({...formData, sale_date: e.target.value})} required />
                                    </div>
                                    <div className="form__group">
                                        <label className="form__label form__label--required">Quantity</label>
                                        <input className="form__input" type="number" min="1" value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} required />
                                    </div>
                                </div>
                                <div className="form__group">
                                    <label className="form__label form__label--required">Sale Price</label>
                                    <input className="form__input" type="number" step="0.01" min="0" value={formData.sale_price} onChange={(e) => setFormData({...formData, sale_price: e.target.value})} required />
                                </div>
                            </div>
                            <div className="modal__footer">
                                <button type="button" className="btn btn--secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn--primary">Create Sale</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* View Modal */}
            {viewingSale && (
                <div className="modal-overlay" onClick={() => setViewingSale(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal__header">
                            <h3 className="modal__title">Sale Details</h3>
                            <button className="modal__close" onClick={() => setViewingSale(null)}>
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <div className="modal__body">
                            <div className="form__row">
                                <div className="form__group">
                                    <label className="form__label">Product</label>
                                    <input className="form__input" value={viewingSale.product?.product_name} disabled />
                                </div>
                                <div className="form__group">
                                    <label className="form__label">Warehouse</label>
                                    <input className="form__input" value={viewingSale.warehouse?.warehouse_name} disabled />
                                </div>
                            </div>
                            <div className="form__row">
                                <div className="form__group">
                                    <label className="form__label">Sale Date</label>
                                    <input className="form__input" value={new Date(viewingSale.sale_date).toLocaleDateString()} disabled />
                                </div>
                                <div className="form__group">
                                    <label className="form__label">Quantity</label>
                                    <input className="form__input" value={viewingSale.quantity} disabled />
                                </div>
                            </div>
                            <div className="form__row">
                                <div className="form__group">
                                    <label className="form__label">Sale Price</label>
                                    <input className="form__input" value={viewingSale.sale_price} disabled />
                                </div>
                                <div className="form__group">
                                    <label className="form__label">Total</label>
                                    <input className="form__input" value={`$${(viewingSale.quantity * viewingSale.sale_price).toLocaleString()}`} disabled />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Sales;
