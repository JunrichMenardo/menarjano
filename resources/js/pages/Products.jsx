import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const Products = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');

    const [formData, setFormData] = useState({
        product_name: '',
        product_brand: '',
        sku: '',
        description: '',
        category_id: '',
        supplier_id: '',
    });

    const { success, error } = useToast();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [productsRes, categoriesRes, suppliersRes] = await Promise.all([
                api.get('/products'),
                api.get('/categories-all'),
                api.get('/suppliers-all'),
            ]);
            setProducts(productsRes.data.data || []);
            setCategories(categoriesRes.data || []);
            setSuppliers(suppliersRes.data || []);
        } catch (err) {
            error('Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingProduct) {
                await api.put(`/products/${editingProduct.id}`, formData);
                success('Product updated successfully');
            } else {
                await api.post('/products', formData);
                success('Product created successfully');
            }
            setShowModal(false);
            setEditingProduct(null);
            resetForm();
            fetchData();
        } catch (err) {
            error(err.response?.data?.message || 'Failed to save product');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this product?')) return;
        try {
            await api.delete(`/products/${id}`);
            success('Product deleted successfully');
            fetchData();
        } catch (err) {
            error('Failed to delete product');
        }
    };

    const handleArchive = async (id) => {
        if (!confirm('Are you sure you want to archive this product?')) return;
        try {
            await api.post(`/products/${id}/archive`);
            success('Product archived successfully');
            fetchData();
        } catch (err) {
            error('Failed to archive product');
        }
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            product_name: product.product_name,
            product_brand: product.product_brand || '',
            sku: product.sku,
            description: product.description || '',
            category_id: product.category_id,
            supplier_id: product.supplier_id || '',
        });
        setShowModal(true);
    };

    const resetForm = () => {
        setFormData({
            product_name: '',
            product_brand: '',
            sku: '',
            description: '',
            category_id: '',
            supplier_id: '',
        });
    };

    const filteredProducts = products.filter(p => {
        const matchesSearch = p.product_name.toLowerCase().includes(search.toLowerCase()) ||
                            p.sku.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = !categoryFilter || p.category_id === parseInt(categoryFilter);
        return matchesSearch && matchesCategory;
    });

    if (loading) return <div className="loading">Loading products...</div>;

    return (
        <div>
            <div className="page-header">
                <div className="page-header__left">
                    <h1>Products</h1>
                    <p>Manage your product catalog</p>
                </div>
                <div className="page-header__right">
                    <button className="btn btn--primary" onClick={() => { resetForm(); setEditingProduct(null); setShowModal(true); }}>
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 16, height: 16 }}>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add Product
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
                        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                            <option value="">All Categories</option>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.category_name}</option>)}
                        </select>
                    </div>
                </div>

                <table className="table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Brand</th>
                            <th>SKU</th>
                            <th>Category</th>
                            <th>Stock</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredProducts.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="table__empty">
                                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                    </svg>
                                    <p>No products found</p>
                                </td>
                            </tr>
                        ) : (
                            filteredProducts.map((product) => (
                                <tr key={product.id}>
                                    <td>{product.product_name}</td>
                                    <td>{product.product_brand || '-'}</td>
                                    <td>{product.sku}</td>
                                    <td>{product.category?.category_name}</td>
                                    <td>
                                        <span className={`status-badge status-badge--${product.total_stock <= 10 ? 'danger' : 'success'}`}>
                                            {product.total_stock}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="table__actions">
                                            <button className="table__action-btn table__action-btn--edit" onClick={() => handleEdit(product)}>
                                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </button>
                                            <button className="table__action-btn" onClick={() => handleArchive(product.id)} title="Archive" style={{ color: '#8b5cf6' }}>
                                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                                                </svg>
                                            </button>
                                            <button className="table__action-btn table__action-btn--delete" onClick={() => handleDelete(product.id)}>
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
                            <h3 className="modal__title">{editingProduct ? 'Edit Product' : 'Add Product'}</h3>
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
                                        <label className="form__label form__label--required">Product Name</label>
                                        <input className="form__input" value={formData.product_name} onChange={(e) => setFormData({...formData, product_name: e.target.value})} required />
                                    </div>
                                    <div className="form__group">
                                        <label className="form__label">Brand</label>
                                        <input className="form__input" value={formData.product_brand} onChange={(e) => setFormData({...formData, product_brand: e.target.value})} />
                                    </div>
                                </div>
                                <div className="form__row">
                                    <div className="form__group">
                                        <label className="form__label form__label--required">SKU</label>
                                        <input className="form__input" value={formData.sku} onChange={(e) => setFormData({...formData, sku: e.target.value})} required />
                                    </div>
                                    <div className="form__group"></div>
                                </div>
                                <div className="form__group">
                                    <label className="form__label">Description</label>
                                    <textarea className="form__textarea" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} rows="3" />
                                </div>
                                <div className="form__row">
                                    <div className="form__group">
                                        <label className="form__label form__label--required">Category</label>
                                        <select className="form__select" value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})} required>
                                            <option value="">Select Category</option>
                                            {categories.map(c => <option key={c.id} value={c.id}>{c.category_name}</option>)}
                                        </select>
                                    </div>
                                    <div className="form__group">
                                        <label className="form__label">Supplier</label>
                                        <select className="form__select" value={formData.supplier_id} onChange={(e) => setFormData({...formData, supplier_id: e.target.value})}>
                                            <option value="">Select Supplier</option>
                                            {suppliers.map(s => <option key={s.id} value={s.id}>{s.supplier_name}</option>)}
                                        </select>
                                    </div>
                                </div>
                            </div>
                            <div className="modal__footer">
                                <button type="button" className="btn btn--secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn--primary">{editingProduct ? 'Update' : 'Create'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Products;
