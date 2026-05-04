import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const Warehouses = () => {
    const [warehouses, setWarehouses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingWarehouse, setEditingWarehouse] = useState(null);
    const [search, setSearch] = useState('');

    const [formData, setFormData] = useState({
        warehouse_name: '',
        location: '',
    });

    const { success, error } = useToast();

    useEffect(() => {
        fetchWarehouses();
    }, []);

    const fetchWarehouses = async () => {
        try {
            const response = await api.get('/warehouses');
            setWarehouses(response.data.data || []);
        } catch (err) {
            error('Failed to load warehouses');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingWarehouse) {
                await api.put(`/warehouses/${editingWarehouse.id}`, formData);
                success('Warehouse updated successfully');
            } else {
                await api.post('/warehouses', formData);
                success('Warehouse created successfully');
            }
            setShowModal(false);
            setEditingWarehouse(null);
            resetForm();
            fetchWarehouses();
        } catch (err) {
            error(err.response?.data?.message || 'Failed to save warehouse');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this warehouse?')) return;
        try {
            await api.delete(`/warehouses/${id}`);
            success('Warehouse deleted successfully');
            fetchWarehouses();
        } catch (err) {
            error('Failed to delete warehouse');
        }
    };

    const handleArchive = async (id) => {
        if (!confirm('Are you sure you want to archive this warehouse?')) return;
        try {
            await api.post(`/warehouses/${id}/archive`);
            success('Warehouse archived successfully');
            fetchWarehouses();
        } catch (err) {
            error('Failed to archive warehouse');
        }
    };

    const handleEdit = (warehouse) => {
        setEditingWarehouse(warehouse);
        setFormData({
            warehouse_name: warehouse.warehouse_name,
            location: warehouse.location || '',
        });
        setShowModal(true);
    };

    const resetForm = () => {
        setFormData({ warehouse_name: '', location: '' });
    };

    const filteredWarehouses = warehouses.filter(w =>
        w.warehouse_name.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) return <div className="loading">Loading warehouses...</div>;

    return (
        <div>
            <div className="page-header">
                <div className="page-header__left">
                    <h1>Warehouses</h1>
                    <p>Manage your storage locations</p>
                </div>
                <div className="page-header__right">
                    <button className="btn btn--primary" onClick={() => { resetForm(); setEditingWarehouse(null); setShowModal(true); }}>
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 16, height: 16 }}>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add Warehouse
                    </button>
                </div>
            </div>

            <div className="data-list">
                <div className="data-list__header">
                    <div className="data-list__filters">
                        <input
                            type="text"
                            placeholder="Search warehouses..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <table className="table">
                    <thead>
                        <tr>
                            <th>Warehouse Name</th>
                            <th>Location</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredWarehouses.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="table__empty">
                                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                    </svg>
                                    <p>No warehouses found</p>
                                </td>
                            </tr>
                        ) : (
                            filteredWarehouses.map((warehouse) => (
                                <tr key={warehouse.id}>
                                    <td>{warehouse.warehouse_name}</td>
                                    <td>{warehouse.location || '-'}</td>
                                    <td>
                                        <div className="table__actions">
                                            <button className="table__action-btn table__action-btn--edit" onClick={() => handleEdit(warehouse)}>
                                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </button>
                                            <button className="table__action-btn" onClick={() => handleArchive(warehouse.id)} title="Archive" style={{ color: '#8b5cf6' }}>
                                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                                                </svg>
                                            </button>
                                            <button className="table__action-btn table__action-btn--delete" onClick={() => handleDelete(warehouse.id)}>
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

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal__header">
                            <h3 className="modal__title">{editingWarehouse ? 'Edit Warehouse' : 'Add Warehouse'}</h3>
                            <button className="modal__close" onClick={() => setShowModal(false)}>
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal__body">
                                <div className="form__group">
                                    <label className="form__label form__label--required">Warehouse Name</label>
                                    <input className="form__input" value={formData.warehouse_name} onChange={(e) => setFormData({...formData, warehouse_name: e.target.value})} required />
                                </div>
                                <div className="form__group">
                                    <label className="form__label">Location</label>
                                    <input className="form__input" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} />
                                </div>
                            </div>
                            <div className="modal__footer">
                                <button type="button" className="btn btn--secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn--primary">{editingWarehouse ? 'Update' : 'Create'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Warehouses;
