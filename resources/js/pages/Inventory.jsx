import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const Inventory = () => {
    const [inventory, setInventory] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAdjustModal, setShowAdjustModal] = useState(false);
    const [showTransferModal, setShowTransferModal] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);
    const [warehouseFilter, setWarehouseFilter] = useState('');
    const [search, setSearch] = useState('');

    const [adjustForm, setAdjustForm] = useState({ current_quantity: '', notes: '' });
    const [transferForm, setTransferForm] = useState({
        product_id: '',
        from_warehouse_id: '',
        to_warehouse_id: '',
        quantity: '',
        notes: ''
    });

    const { success, error } = useToast();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [inventoryRes, warehousesRes, productsRes] = await Promise.all([
                api.get('/inventory'),
                api.get('/warehouses-all'),
                api.get('/products'),
            ]);
            setInventory(inventoryRes.data.data || []);
            setWarehouses(warehousesRes.data || []);
            setProducts(productsRes.data.data || []);
        } catch (err) {
            error('Failed to load inventory');
        } finally {
            setLoading(false);
        }
    };

    const handleAdjust = async (e) => {
        e.preventDefault();
        try {
            await api.post(`/inventory/${selectedItem.id}/adjust`, adjustForm);
            success('Inventory adjusted successfully');
            setShowAdjustModal(false);
            setAdjustForm({ quantity: '', notes: '' });
            fetchData();
        } catch (err) {
            error(err.response?.data?.message || 'Failed to adjust inventory');
        }
    };

    const handleTransfer = async (e) => {
        e.preventDefault();
        try {
            await api.post('/inventory/transfer', transferForm);
            success('Stock transferred successfully');
            setShowTransferModal(false);
            setTransferForm({ product_id: '', from_warehouse_id: '', to_warehouse_id: '', quantity: '', notes: '' });
            fetchData();
        } catch (err) {
            error(err.response?.data?.message || 'Failed to transfer stock');
        }
    };

    const openAdjustModal = (item) => {
        setSelectedItem(item);
        setAdjustForm({ current_quantity: item.current_quantity, notes: '' });
        setShowAdjustModal(true);
    };

    const filteredInventory = inventory.filter(item => {
        const matchesWarehouse = !warehouseFilter || item.warehouse_id === parseInt(warehouseFilter);
        const matchesSearch = item.product?.product_name?.toLowerCase().includes(search.toLowerCase()) ||
                            item.product?.sku?.toLowerCase().includes(search.toLowerCase());
        return matchesWarehouse && matchesSearch;
    });

    if (loading) return <div className="loading">Loading inventory...</div>;

    return (
        <div>
            <div className="page-header">
                <div className="page-header__left">
                    <h1>Inventory</h1>
                    <p>Manage stock levels across warehouses</p>
                </div>
                <div className="page-header__right">
                    <button className="btn btn--primary" onClick={() => setShowTransferModal(true)}>
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 16, height: 16 }}>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                        </svg>
                        Transfer Stock
                    </button>
                </div>
            </div>

            <div className="data-list">
                <div className="data-list__header">
                    <div className="data-list__filters">
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <select value={warehouseFilter} onChange={(e) => setWarehouseFilter(e.target.value)}>
                            <option value="">All Warehouses</option>
                            {warehouses.map(w => <option key={w.id} value={w.id}>{w.warehouse_name}</option>)}
                        </select>
                    </div>
                </div>

                <table className="table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>SKU</th>
                            <th>Warehouse</th>
                            <th>Current Qty</th>
                            <th>Reorder Level</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredInventory.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="table__empty">
                                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                    <p>No inventory found</p>
                                </td>
                            </tr>
                        ) : (
                            filteredInventory.map((item) => (
                                <tr key={item.id}>
                                    <td>{item.product?.product_name}</td>
                                    <td>{item.product?.sku}</td>
                                    <td>{item.warehouse?.warehouse_name}</td>
                                    <td>{item.current_quantity}</td>
                                    <td>{item.reorder_level}</td>
                                    <td>
                                        <span className={`status-badge ${item.is_low_stock ? 'status-badge--danger' : 'status-badge--success'}`}>
                                            {item.is_low_stock ? 'Low Stock' : 'OK'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="table__actions">
                                            <button className="table__action-btn table__action-btn--edit" onClick={() => openAdjustModal(item)} title="Adjust">
                                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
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

            {/* Adjust Modal */}
            {showAdjustModal && selectedItem && (
                <div className="modal-overlay" onClick={() => setShowAdjustModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal__header">
                            <h3 className="modal__title">Adjust Inventory</h3>
                            <button className="modal__close" onClick={() => setShowAdjustModal(false)}>
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <form onSubmit={handleAdjust}>
                            <div className="modal__body">
                                <div className="form__group">
                                    <label className="form__label">Product</label>
                                    <input className="form__input" value={selectedItem.product?.name} disabled />
                                </div>
                                <div className="form__group">
                                    <label className="form__label">Warehouse</label>
                                    <input className="form__input" value={selectedItem.warehouse?.name} disabled />
                                </div>
                                <div className="form__group">
                                    <label className="form__label form__label--required">New Quantity</label>
                                    <input className="form__input" type="number" min="0" value={adjustForm.current_quantity} onChange={(e) => setAdjustForm({...adjustForm, current_quantity: e.target.value})} required />
                                </div>
                                <div className="form__group">
                                    <label className="form__label">Notes</label>
                                    <textarea className="form__textarea" value={adjustForm.notes} onChange={(e) => setAdjustForm({...adjustForm, notes: e.target.value})} rows="2" />
                                </div>
                            </div>
                            <div className="modal__footer">
                                <button type="button" className="btn btn--secondary" onClick={() => setShowAdjustModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn--primary">Adjust</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Transfer Modal */}
            {showTransferModal && (
                <div className="modal-overlay" onClick={() => setShowTransferModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal__header">
                            <h3 className="modal__title">Transfer Stock</h3>
                            <button className="modal__close" onClick={() => setShowTransferModal(false)}>
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <form onSubmit={handleTransfer}>
                            <div className="modal__body">
                                <div className="form__group">
                                    <label className="form__label form__label--required">Product</label>
                                    <select className="form__select" value={transferForm.product_id} onChange={(e) => setTransferForm({...transferForm, product_id: e.target.value})} required>
                                        <option value="">Select Product</option>
                                        {products.map(p => <option key={p.id} value={p.id}>{p.product_name} ({p.sku})</option>)}
                                    </select>
                                </div>
                                <div className="form__row">
                                    <div className="form__group">
                                        <label className="form__label form__label--required">From Warehouse</label>
                                        <select className="form__select" value={transferForm.from_warehouse_id} onChange={(e) => setTransferForm({...transferForm, from_warehouse_id: e.target.value})} required>
                                            <option value="">Select</option>
                                            {warehouses.map(w => <option key={w.id} value={w.id}>{w.warehouse_name}</option>)}
                                        </select>
                                    </div>
                                    <div className="form__group">
                                        <label className="form__label form__label--required">To Warehouse</label>
                                        <select className="form__select" value={transferForm.to_warehouse_id} onChange={(e) => setTransferForm({...transferForm, to_warehouse_id: e.target.value})} required>
                                            <option value="">Select</option>
                                            {warehouses.map(w => <option key={w.id} value={w.id}>{w.warehouse_name}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div className="form__group">
                                    <label className="form__label form__label--required">Quantity</label>
                                    <input className="form__input" type="number" min="1" value={transferForm.quantity} onChange={(e) => setTransferForm({...transferForm, quantity: e.target.value})} required />
                                </div>
                                <div className="form__group">
                                    <label className="form__label">Notes</label>
                                    <textarea className="form__textarea" value={transferForm.notes} onChange={(e) => setTransferForm({...transferForm, notes: e.target.value})} rows="2" />
                                </div>
                            </div>
                            <div className="modal__footer">
                                <button type="button" className="btn btn--secondary" onClick={() => setShowTransferModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn--primary">Transfer</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Inventory;
