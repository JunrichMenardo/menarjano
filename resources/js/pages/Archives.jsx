import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const Archives = () => {
    // Navigation state
    const [activeSection, setActiveSection] = useState('archives'); // 'archives' | 'recently-archived'

    // Data states
    const [archivedItems, setArchivedItems] = useState([]);
    const [recentlyDeletedItems, setRecentlyDeletedItems] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filter states
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('date_desc');
    const [activeTab, setActiveTab] = useState('all');

    const { success, error } = useToast();

    const navigationTabs = [
        { id: 'archives', label: 'Archives', icon: 'M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4', desc: 'Archived items that can be unarchived' },
        { id: 'recently-deleted', label: 'Recently Deleted', icon: 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16', desc: 'Soft-deleted items (Trash)' },
    ];

    const typeTabs = [
        { id: 'all', label: 'All', icon: 'M4 6h16M4 10h16M4 14h16M4 18h16', color: '#64748b' },
        { id: 'products', label: 'Products', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4', color: '#3b82f6' },
        { id: 'categories', label: 'Categories', icon: 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z', color: '#10b981' },
        { id: 'suppliers', label: 'Suppliers', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z', color: '#f59e0b' },
        { id: 'warehouses', label: 'Warehouses', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4', color: '#8b5cf6' },
    ];

    // Fetch all items
    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        setLoading(true);
        try {
            const types = ['products', 'categories', 'suppliers', 'warehouses'];

            // Fetch archived items
            const archivedResponses = await Promise.all(
                types.map(type => api.get(`/${type}-archived`).catch(() => ({ data: { data: [] } })))
            );

            let archivedCombined = [];
            archivedResponses.forEach((response, index) => {
                const items = response.data.data || [];
                const typeWithMeta = items.map(item => ({
                    ...item,
                    itemType: types[index],
                    name: getItemName(item, types[index]),
                    itemSource: 'archived',
                }));
                archivedCombined = [...archivedCombined, ...typeWithMeta];
            });

            setArchivedItems(archivedCombined);

            // Fetch soft-deleted items (trash)
            const deletedResponses = await Promise.all(
                types.map(type => api.get(`/archives/${type}`).catch(() => ({ data: { data: [] } })))
            );

            let deletedCombined = [];
            deletedResponses.forEach((response, index) => {
                const items = response.data.data || [];
                const typeWithMeta = items.map(item => ({
                    ...item,
                    itemType: types[index],
                    name: getItemName(item, types[index]),
                    itemSource: 'deleted',
                }));
                deletedCombined = [...deletedCombined, ...typeWithMeta];
            });

            // Recently deleted = items deleted in last 30 days
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            const recentDeleted = deletedCombined.filter(item => new Date(item.deleted_at) >= thirtyDaysAgo);
            setRecentlyDeletedItems(recentDeleted);
        } catch (err) {
            error('Failed to load items');
        } finally {
            setLoading(false);
        }
    };

    const handleUnarchive = async (item) => {
        if (!confirm(`Unarchive "${item.name}"?`)) return;
        try {
            await api.post(`/${item.itemType}/${item.id}/unarchive`);
            success(`"${item.name}" unarchived successfully`);
            fetchItems();
        } catch (err) {
            error('Failed to unarchive item');
        }
    };

    const handleRestore = async (item) => {
        if (!confirm(`Restore "${item.name}"?`)) return;
        try {
            await api.post(`/archives/${item.itemType}/${item.id}/restore`);
            success(`"${item.name}" restored successfully`);
            fetchItems();
        } catch (err) {
            error('Failed to restore item');
        }
    };

    const handleForceDelete = async (item) => {
        if (!confirm(`Permanently delete "${item.name}"? This cannot be undone.`)) return;
        try {
            await api.delete(`/archives/${item.itemType}/${item.id}/force`);
            success(`"${item.name}" permanently deleted`);
            fetchItems();
        } catch (err) {
            error('Failed to delete item');
        }
    };

    const getItemName = (item, type) => {
        switch (type) {
            case 'products': return item.product_name;
            case 'categories': return item.category_name;
            case 'suppliers': return item.supplier_name;
            case 'warehouses': return item.warehouse_name;
            default: return item.product_name || item.category_name || item.supplier_name || item.warehouse_name || 'Unknown';
        }
    };

    const getItemDetails = (item) => {
        const details = [];
        if (item.sku) details.push(`SKU: ${item.sku}`);
        if (item.product_brand) details.push(`Brand: ${item.product_brand}`);
        if (item.contact_info) details.push(`Contact: ${item.contact_info}`);
        if (item.location) details.push(`Location: ${item.location}`);
        if (item.phone) details.push(`Phone: ${item.phone}`);
        return details.join(' | ');
    };

    const getTypeLabel = (type) => {
        const labels = { products: 'Product', categories: 'Category', suppliers: 'Supplier', warehouses: 'Warehouse' };
        return labels[type] || type;
    };

    const getTypeColor = (type) => {
        const colors = { products: '#3b82f6', categories: '#10b981', suppliers: '#f59e0b', warehouses: '#8b5cf6' };
        return colors[type] || '#64748b';
    };

    const getTimeAgo = (date) => {
        const then = new Date(date);
        const now = new Date();
        const diffMs = now - then;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays === 1) return 'Yesterday';
        return `${diffDays} days ago`;
    };

    // Get current items based on active section
    const currentItems = activeSection === 'archives' ? archivedItems : recentlyDeletedItems;

    // Filter and sort
    let filteredItems = [...currentItems];
    if (activeTab !== 'all') {
        filteredItems = filteredItems.filter(item => item.itemType === activeTab);
    }
    if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        filteredItems = filteredItems.filter(item =>
            item.name?.toLowerCase().includes(query) ||
            item.product_brand?.toLowerCase().includes(query) ||
            item.sku?.toLowerCase().includes(query)
        );
    }
    filteredItems.sort((a, b) => {
        const dateField = activeSection === 'archives' ? 'archived_at' : 'deleted_at';
        switch (sortBy) {
            case 'date_desc': return new Date(b[dateField]) - new Date(a[dateField]);
            case 'date_asc': return new Date(a[dateField]) - new Date(b[dateField]);
            case 'name': return (a.name || '').localeCompare(b.name || '');
            default: return 0;
        }
    });

    return (
        <div>
            {/* Page Header */}
            <div className="page-header">
                <div className="page-header__left">
                    <h1>Archives</h1>
                    <p>Manage and restore deleted items</p>
                </div>
            </div>

            {/* Main Navigation - Archives | Recently Deleted */}
            <div style={{
                display: 'flex', gap: '0.5rem', marginBottom: '1.5rem',
                background: '#f1f5f9', padding: '0.5rem', borderRadius: '0.75rem'
            }}>
                {navigationTabs.map((nav) => (
                    <button
                        key={nav.id}
                        onClick={() => {
                            setActiveSection(nav.id);
                            setActiveTab('all');
                            setSearchQuery('');
                        }}
                        style={{
                            flex: 1, display: 'flex', alignItems: 'center', gap: '0.75rem',
                            padding: '1rem 1.25rem', border: 'none', borderRadius: '0.5rem',
                            background: activeSection === nav.id ? 'white' : 'transparent',
                            boxShadow: activeSection === nav.id ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                            cursor: 'pointer', textAlign: 'left',
                            transition: 'all 0.2s'
                        }}
                    >
                        <div style={{
                            width: 40, height: 40, borderRadius: '0.5rem',
                            background: activeSection === nav.id ? '#3b82f6' : '#cbd5e1',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: 'white'
                        }}>
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 22, height: 22 }}>
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={nav.icon} />
                            </svg>
                        </div>
                        <div>
                            <div style={{
                                fontWeight: 700, fontSize: '0.9375rem',
                                color: activeSection === nav.id ? '#1e293b' : '#64748b'
                            }}>
                                {nav.label}
                            </div>
                            <div style={{
                                fontSize: '0.75rem', color: activeSection === nav.id ? '#3b82f6' : '#94a3b8',
                                marginTop: '0.125rem'
                            }}>
                                {nav.desc}
                            </div>
                        </div>
                        <span style={{
                            marginLeft: 'auto', padding: '0.25rem 0.75rem', borderRadius: '9999px',
                            background: activeSection === nav.id ? '#eff6ff' : '#e2e8f0',
                            color: activeSection === nav.id ? '#3b82f6' : '#64748b',
                            fontWeight: 700, fontSize: '0.875rem'
                        }}>
                            {nav.id === 'archives' ? archivedItems.length : recentlyDeletedItems.length}
                        </span>
                    </button>
                ))}
            </div>

            {/* Section Header */}
            <div style={{
                marginBottom: '1.5rem', padding: '1.25rem',
                background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
                borderRadius: '0.75rem', border: '1px solid #93c5fd',
                display: 'flex', alignItems: 'center', gap: '1rem'
            }}>
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 32, height: 32, color: '#2563eb' }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                    <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#1e40af', margin: 0 }}>
                        {activeSection === 'archives' ? 'All Archived Items' : 'Recently Deleted Items (Last 30 Days)'}
                    </h2>
                    <p style={{ fontSize: '0.875rem', color: '#3b82f6', margin: '0.25rem 0 0 0' }}>
                        {activeSection === 'archives'
                            ? 'Archived items can be unarchived or permanently deleted'
                            : 'Quick access to items deleted in the last 30 days'}
                    </p>
                </div>
            </div>

            {/* Type Filter Tabs */}
            <div className="tabs" style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', borderBottom: '2px solid #e2e8f0' }}>
                {typeTabs.map((t) => {
                    const count = t.id === 'all'
                        ? currentItems.length
                        : currentItems.filter(i => i.itemType === t.id).length;
                    return (
                        <button
                            key={t.id}
                            onClick={() => setActiveTab(t.id)}
                            style={{
                                padding: '0.625rem 1rem', background: 'none', border: 'none',
                                borderBottom: activeTab === t.id ? `2px solid ${t.color}` : 'none',
                                color: activeTab === t.id ? t.color : '#64748b',
                                fontWeight: activeTab === t.id ? 600 : 400, cursor: 'pointer',
                                display: 'flex', alignItems: 'center', gap: '0.5rem',
                                marginBottom: '-2px', fontSize: '0.875rem'
                            }}
                        >
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 16, height: 16 }}>
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={t.icon} />
                            </svg>
                            {t.label}
                            {count > 0 && (
                                <span style={{
                                    background: activeTab === t.id ? t.color : '#e2e8f0',
                                    color: activeTab === t.id ? 'white' : '#64748b',
                                    padding: '0.125rem 0.5rem', borderRadius: '9999px', fontSize: '0.75rem'
                                }}>
                                    {count}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Search and Sort */}
            <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '250px' }}>
                    <div style={{ position: 'relative' }}>
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 18, height: 18, position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text"
                            placeholder={`Search ${activeSection === 'archives' ? 'archived' : 'recently deleted'} items...`}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{
                                width: '100%', padding: '0.625rem 0.75rem 0.625rem 2.5rem',
                                border: '1px solid #e2e8f0', borderRadius: '0.5rem', fontSize: '0.875rem'
                            }}
                        />
                    </div>
                </div>
                <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    style={{
                        padding: '0.625rem 0.75rem', border: '1px solid #e2e8f0',
                        borderRadius: '0.5rem', fontSize: '0.875rem', backgroundColor: 'white'
                    }}
                >
                    <option value="date_desc">Newest First</option>
                    <option value="date_asc">Oldest First</option>
                    <option value="name">Name (A-Z)</option>
                </select>
            </div>

            {/* Items Table */}
            {loading ? (
                <div className="loading">Loading...</div>
            ) : (
                <div className="data-list">
                    <table className="table">
                        <thead>
                            <tr>
                                <th style={{ width: '100px' }}>Type</th>
                                <th>Name</th>
                                <th>Details</th>
                                <th>{activeSection === 'archives' ? 'Archived' : 'Deleted'}</th>
                                <th style={{ width: '120px' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredItems.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="table__empty">
                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 48, height: 48, marginBottom: 8 }}>
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                        <p style={{ fontSize: '1rem', fontWeight: 500 }}>
                                            {searchQuery ? 'No items match your search' : 'No items found'}
                                        </p>
                                        <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: 4 }}>
                                            {searchQuery ? 'Try a different search term' : activeSection === 'archives' ? 'Archived items will appear here' : 'Deleted items will appear here'}
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                filteredItems.map((item) => (
                                    <tr key={`${item.itemType}-${item.id}`}>
                                        <td>
                                            <span style={{
                                                display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
                                                padding: '0.25rem 0.75rem', backgroundColor: `${getTypeColor(item.itemType)}15`,
                                                color: getTypeColor(item.itemType), borderRadius: '9999px',
                                                fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase'
                                            }}>
                                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 12, height: 12 }}>
                                                    {item.itemType === 'products' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />}
                                                    {item.itemType === 'categories' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />}
                                                    {item.itemType === 'suppliers' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />}
                                                    {item.itemType === 'warehouses' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />}
                                                </svg>
                                                {getTypeLabel(item.itemType)}
                                            </span>
                                        </td>
                                        <td style={{ fontWeight: 500 }}>{item.name}</td>
                                        <td style={{ color: '#64748b', fontSize: '0.875rem' }}>{getItemDetails(item) || '-'}</td>
                                        <td>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                                <span style={{ fontSize: '0.875rem', color: activeSection === 'archives' ? '#8b5cf6' : '#ef4444', fontWeight: 500 }}>
                                                    {getTimeAgo(activeSection === 'archives' ? item.archived_at : item.deleted_at)}
                                                </span>
                                                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                                                    {new Date(activeSection === 'archives' ? item.archived_at : item.deleted_at).toLocaleString()}
                                                </span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="table__actions">
                                                {activeSection === 'archives' ? (
                                                    <button className="table__action-btn" onClick={() => handleUnarchive(item)} title="Unarchive" style={{ color: '#10b981' }}>
                                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                                                        </svg>
                                                    </button>
                                                ) : (
                                                    <button className="table__action-btn" onClick={() => handleRestore(item)} title="Restore" style={{ color: '#10b981' }}>
                                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                                        </svg>
                                                    </button>
                                                )}
                                                <button className="table__action-btn table__action-btn--delete" onClick={() => handleForceDelete(item)} title="Delete Permanently">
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
            )}
        </div>
    );
};

export default Archives;
