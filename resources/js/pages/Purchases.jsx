import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const Purchases = () => {
    const [purchases, setPurchases] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [viewingPurchase, setViewingPurchase] = useState(null);

    const [formData, setFormData] = useState({
        product_id: '',
        supplier_id: '',
        warehouse_id: '',
        quantity: '',
        purchase_price: '',
        purchase_date: new Date().toISOString().split('T')[0],
    });

    const { success, error } = useToast();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [purchasesRes, suppliersRes, warehousesRes, productsRes] = await Promise.all([
                api.get('/purchases'),
                api.get('/suppliers-all'),
                api.get('/warehouses-all'),
                api.get('/products'),
            ]);
            setPurchases(purchasesRes.data.data || []);
            setSuppliers(suppliersRes.data || []);
            setWarehouses(warehousesRes.data || []);
            setProducts(productsRes.data.data || []);
        } catch (err) {
            error('Failed to load purchases');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/purchases', formData);
            success('Purchase recorded successfully');
            setShowModal(false);
            resetForm();
            fetchData();
        } catch (err) {
            error(err.response?.data?.message || 'Failed to create purchase');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this purchase? This will revert inventory.')) return;
        try {
            await api.delete(`/purchases/${id}`);
            success('Purchase deleted successfully');
            fetchData();
        } catch (err) {
            error('Failed to delete purchase');
        }
    };

    const resetForm = () => {
        setFormData({
            product_id: '',
            supplier_id: '',
            warehouse_id: '',
            quantity: '',
            purchase_price: '',
            purchase_date: new Date().toISOString().split('T')[0],
        });
    };

    if (loading) return <div className="loading">Loading purchases...</div>;

    return (
        <div>
            <div className="page-header">
                <div className="page-header__left">
                    <h1>Purchases</h1>
                    <p>Manage purchase orders from suppliers</p>
                </div>
                <div className="page-header__right">
                    <button className="btn btn--primary" onClick={() => { resetForm(); setShowModal(true); }}>
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 16, height: 16 }}>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        New Purchase
                    </button>
                </div>
            </div>

            <div className="data-list">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Supplier</th>
                            <th>Warehouse</th>
                            <th>Qty</th>
                            <th>Price</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {purchases.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="table__empty">
                                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                    </svg>
                                    <p>No purchases found</p>
                                </td>
                            </tr>
                        ) : (
                            purchases.map((purchase) => (
                                <tr key={purchase.id}>
                                    <td>{purchase.product?.product_name}</td>
                                    <td>{purchase.supplier?.supplier_name}</td>
                                    <td>{purchase.warehouse?.warehouse_name}</td>
                                    <td>{purchase.quantity}</td>
                                    <td>${purchase.purchase_price}</td>
                                    <td>{new Date(purchase.purchase_date).toLocaleDateString()}</td>
                                    <td>
                                        <div className="table__actions">
                                            <button className="table__action-btn table__action-btn--edit" onClick={() => setViewingPurchase(purchase)} title="View">
                                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                            </button>
                                            <button className="table__action-btn table__action-btn--delete" onClick={() => handleDelete(purchase.id)} title="Delete">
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
                            <h3 className="modal__title">New Purchase</h3>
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
                                        <label className="form__label form__label--required">Supplier</label>
                                        <select className="form__select" value={formData.supplier_id} onChange={(e) => setFormData({...formData, supplier_id: e.target.value})} required>
                                            <option value="">Select Supplier</option>
                                            {suppliers.map(s => <option key={s.id} value={s.id}>{s.supplier_name}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div className="form__row">
                                    <div className="form__group">
                                        <label className="form__label form__label--required">Warehouse</label>
                                        <select className="form__select" value={formData.warehouse_id} onChange={(e) => setFormData({...formData, warehouse_id: e.target.value})} required>
                                            <option value="">Select Warehouse</option>
                                            {warehouses.map(w => <option key={w.id} value={w.id}>{w.warehouse_name}</option>)}
                                        </select>
                                    </div>
                                    <div className="form__group">
                                        <label className="form__label form__label--required">Purchase Date</label>
                                        <input className="form__input" type="date" value={formData.purchase_date} onChange={(e) => setFormData({...formData, purchase_date: e.target.value})} required />
                                    </div>
                                </div>
                                <div className="form__row">
                                    <div className="form__group">
                                        <label className="form__label form__label--required">Quantity</label>
                                        <input className="form__input" type="number" min="1" value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} required />
                                    </div>
                                    <div className="form__group">
                                        <label className="form__label form__label--required">Purchase Price</label>
                                        <input className="form__input" type="number" step="0.01" min="0" value={formData.purchase_price} onChange={(e) => setFormData({...formData, purchase_price: e.target.value})} required />
                                    </div>
                                </div>
                            </div>
                            <div className="modal__footer">
                                <button type="button" className="btn btn--secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn--primary">Create Purchase</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* View Modal */}
            {viewingPurchase && (
                <div className="modal-overlay" onClick={() => setViewingPurchase(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal__header">
                            <h3 className="modal__title">Purchase Details</h3>
                            <button className="modal__close" onClick={() => setViewingPurchase(null)}>
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <div className="modal__body">
                            <div className="form__row">
                                <div className="form__group">
                                    <label className="form__label">Product</label>
                                    <input className="form__input" value={viewingPurchase.product?.product_name} disabled />
                                </div>
                                <div className="form__group">
                                    <label className="form__label">Supplier</label>
                                    <input className="form__input" value={viewingPurchase.supplier?.supplier_name} disabled />
                                </div>
                            </div>
                            <div className="form__row">
                                <div className="form__group">
                                    <label className="form__label">Warehouse</label>
                                    <input className="form__input" value={viewingPurchase.warehouse?.warehouse_name} disabled />
                                </div>
                                <div className="form__group">
                                    <label className="form__label">Date</label>
                                    <input className="form__input" value={new Date(viewingPurchase.purchase_date).toLocaleDateString()} disabled />
                                </div>
                            </div>
                            <div className="form__row">
                                <div className="form__group">
                                    <label className="form__label">Quantity</label>
                                    <input className="form__input" value={viewingPurchase.quantity} disabled />
                                </div>
                                <div className="form__group">
                                    <label className="form__label">Purchase Price</label>
                                    <input className="form__input" value={viewingPurchase.purchase_price} disabled />
                                </div>
                            </div>
                            <div style={{ marginTop: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '0.5rem' }}>
                                <strong>Total: ${(viewingPurchase.quantity * viewingPurchase.purchase_price).toLocaleString()}</strong>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Purchases;
