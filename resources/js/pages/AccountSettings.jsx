import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

const AccountSettings = () => {
    const { user, setUser, isAdmin } = useAuth();
    const { success, error } = useToast();
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState([]);
    const [showCreateForm, setShowCreateForm] = useState(false);

    const [profileForm, setProfileForm] = useState({
        name: '',
        email: '',
    });

    const [passwordForm, setPasswordForm] = useState({
        current_password: '',
        new_password: '',
        new_password_confirmation: '',
    });

    const [createUserForm, setCreateUserForm] = useState({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: 'stock_manager',
    });

    const [editingUser, setEditingUser] = useState(null);
    const [editForm, setEditForm] = useState({
        name: '',
        email: '',
        role: 'stock_manager',
    });

    const [changingPasswordUser, setChangingPasswordUser] = useState(null);
    const [changePasswordForm, setChangePasswordForm] = useState({
        password: '',
        password_confirmation: '',
    });

    useEffect(() => {
        if (user) {
            setProfileForm({
                name: user.name || '',
                email: user.email || '',
            });
        }
    }, [user]);

    // Fetch users list (admin only)
    useEffect(() => {
        if (isAdmin()) {
            fetchUsers();
        }
    }, [isAdmin]);

    const fetchUsers = async () => {
        try {
            const response = await api.get('/users');
            setUsers(response.data.data || []);
        } catch (err) {
            error('Failed to load users');
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await api.post('/update-profile', profileForm);
            setUser(response.data.user);
            success('Profile updated successfully');
        } catch (err) {
            error(err.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/change-password', passwordForm);
            success('Password changed successfully');
            setPasswordForm({
                current_password: '',
                new_password: '',
                new_password_confirmation: '',
            });
        } catch (err) {
            error(err.response?.data?.message || 'Failed to change password');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await api.post('/users', {
                name: createUserForm.name,
                email: createUserForm.email,
                password: createUserForm.password,
                password_confirmation: createUserForm.password_confirmation,
                role: createUserForm.role,
            });
            success('User created successfully');
            setCreateUserForm({
                name: '',
                email: '',
                password: '',
                password_confirmation: '',
                role: 'stock_manager',
            });
            setShowCreateForm(false);
            fetchUsers();
        } catch (err) {
            error(err.response?.data?.message || 'Failed to create user');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (userId, userName) => {
        if (!confirm(`Are you sure you want to delete "${userName}"? This action cannot be undone.`)) {
            return;
        }
        try {
            await api.delete(`/users/${userId}`);
            success('User deleted successfully');
            fetchUsers();
        } catch (err) {
            error(err.response?.data?.message || 'Failed to delete user');
        }
    };

    const openEditModal = (u) => {
        setEditingUser(u);
        setEditForm({
            name: u.name,
            email: u.email,
            role: u.role,
        });
    };

    const closeEditModal = () => {
        setEditingUser(null);
        setEditForm({
            name: '',
            email: '',
            role: 'stock_manager',
        });
    };

    const handleUpdateUser = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.put(`/users/${editingUser.id}`, editForm);
            success('User updated successfully');
            closeEditModal();
            fetchUsers();
        } catch (err) {
            error(err.response?.data?.message || 'Failed to update user');
        } finally {
            setLoading(false);
        }
    };

    const openChangePasswordModal = (u) => {
        setChangingPasswordUser(u);
        setChangePasswordForm({
            password: '',
            password_confirmation: '',
        });
    };

    const closeChangePasswordModal = () => {
        setChangingPasswordUser(null);
        setChangePasswordForm({
            password: '',
            password_confirmation: '',
        });
    };

    const handleChangeUserPassword = async (e) => {
        e.preventDefault();
        if (changePasswordForm.password !== changePasswordForm.password_confirmation) {
            error('Passwords do not match');
            return;
        }
        setLoading(true);
        try {
            await api.post(`/users/${changingPasswordUser.id}/change-password`, {
                password: changePasswordForm.password,
            });
            success(`Password for "${changingPasswordUser.name}" changed successfully`);
            closeChangePasswordModal();
        } catch (err) {
            error(err.response?.data?.message || 'Failed to change password');
        } finally {
            setLoading(false);
        }
    };

    const getRoleLabel = (role) => {
        const labels = {
            admin: 'Admin',
            stock_manager: 'Stock Manager',
        };
        return labels[role] || role;
    };

    const getRoleColor = (role) => {
        const colors = {
            admin: '#8b5cf6',
            stock_manager: '#3b82f6',
        };
        return colors[role] || '#64748b';
    };

    return (
        <div>
            <div className="page-header">
                <div className="page-header__left">
                    <h1>Account Settings</h1>
                    <p>Manage your profile and security settings</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: isAdmin() ? '1fr 1fr' : '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                {/* Profile Settings */}
                <div className="card">
                    <div className="card__header">
                        <h3 className="card__title">
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 20, height: 20, marginRight: 8 }}>
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            Profile Information
                        </h3>
                    </div>
                    <form onSubmit={handleProfileUpdate}>
                        <div className="card__body">
                            <div className="form__group">
                                <label className="form__label form__label--required">Name</label>
                                <input
                                    className="form__input"
                                    type="text"
                                    value={profileForm.name}
                                    onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="form__group">
                                <label className="form__label form__label--required">Email</label>
                                <input
                                    className="form__input"
                                    type="email"
                                    value={profileForm.email}
                                    onChange={(e) => setProfileForm({...profileForm, email: e.target.value})}
                                    required
                                />
                            </div>
                        </div>
                        <div className="card__footer" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <button type="submit" className="btn btn--primary" disabled={loading}>
                                {loading ? 'Saving...' : 'Update Profile'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Password Change */}
                <div className="card">
                    <div className="card__header">
                        <h3 className="card__title">
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 20, height: 20, marginRight: 8 }}>
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                            Change Password
                        </h3>
                    </div>
                    <form onSubmit={handlePasswordChange}>
                        <div className="card__body">
                            <div className="form__group">
                                <label className="form__label form__label--required">Current Password</label>
                                <input
                                    className="form__input"
                                    type="password"
                                    value={passwordForm.current_password}
                                    onChange={(e) => setPasswordForm({...passwordForm, current_password: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="form__group">
                                <label className="form__label form__label--required">New Password</label>
                                <input
                                    className="form__input"
                                    type="password"
                                    value={passwordForm.new_password}
                                    onChange={(e) => setPasswordForm({...passwordForm, new_password: e.target.value})}
                                    required
                                    minLength="8"
                                />
                            </div>
                            <div className="form__group">
                                <label className="form__label form__label--required">Confirm New Password</label>
                                <input
                                    className="form__input"
                                    type="password"
                                    value={passwordForm.new_password_confirmation}
                                    onChange={(e) => setPasswordForm({...passwordForm, new_password_confirmation: e.target.value})}
                                    required
                                />
                            </div>
                        </div>
                        <div className="card__footer" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <button type="submit" className="btn btn--primary" disabled={loading}>
                                {loading ? 'Changing...' : 'Change Password'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Admin Only: User Management */}
            {isAdmin() && (
                <div className="card">
                    <div className="card__header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 className="card__title">
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 20, height: 20, marginRight: 8 }}>
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            User Management (Admin Only)
                        </h3>
                        <button
                            className="btn btn--primary"
                            onClick={() => setShowCreateForm(!showCreateForm)}
                        >
                            {showCreateForm ? 'Cancel' : '+ Create User'}
                        </button>
                    </div>

                    {showCreateForm && (
                        <div className="card__body" style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                            <h4 style={{ marginBottom: '1rem', color: '#1e293b' }}>Create New User</h4>
                            <form onSubmit={handleCreateUser}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div className="form__group">
                                        <label className="form__label form__label--required">Name</label>
                                        <input
                                            className="form__input"
                                            type="text"
                                            value={createUserForm.name}
                                            onChange={(e) => setCreateUserForm({...createUserForm, name: e.target.value})}
                                            required
                                        />
                                    </div>
                                    <div className="form__group">
                                        <label className="form__label form__label--required">Email</label>
                                        <input
                                            className="form__input"
                                            type="email"
                                            value={createUserForm.email}
                                            onChange={(e) => setCreateUserForm({...createUserForm, email: e.target.value})}
                                            required
                                        />
                                    </div>
                                    <div className="form__group">
                                        <label className="form__label form__label--required">Password</label>
                                        <input
                                            className="form__input"
                                            type="password"
                                            value={createUserForm.password}
                                            onChange={(e) => setCreateUserForm({...createUserForm, password: e.target.value})}
                                            required
                                            minLength="8"
                                        />
                                    </div>
                                    <div className="form__group">
                                        <label className="form__label form__label--required">Confirm Password</label>
                                        <input
                                            className="form__input"
                                            type="password"
                                            value={createUserForm.password_confirmation}
                                            onChange={(e) => setCreateUserForm({...createUserForm, password_confirmation: e.target.value})}
                                            required
                                        />
                                    </div>
                                    <div className="form__group" style={{ gridColumn: '1 / -1' }}>
                                        <label className="form__label form__label--required">Role</label>
                                        <select
                                            className="form__input"
                                            value={createUserForm.role}
                                            onChange={(e) => setCreateUserForm({...createUserForm, role: e.target.value})}
                                            required
                                            style={{ width: '100%' }}
                                        >
                                            <option value="stock_manager">Stock Manager</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                    </div>
                                </div>
                                <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
                                    <button type="submit" className="btn btn--primary" disabled={loading}>
                                        {loading ? 'Creating...' : 'Create User'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    <div className="card__body" style={{ padding: 0 }}>
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Created</th>
                                    <th style={{ width: '100px' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="table__empty">
                                            <p>No users found</p>
                                        </td>
                                    </tr>
                                ) : (
                                    users.map((u) => (
                                        <tr key={u.id}>
                                            <td style={{ fontWeight: 500 }}>
                                                {u.name}
                                                {u.id === user?.id && (
                                                    <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', color: '#8b5cf6' }}>
                                                        (You)
                                                    </span>
                                                )}
                                            </td>
                                            <td>{u.email}</td>
                                            <td>
                                                <span style={{
                                                    display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
                                                    padding: '0.25rem 0.75rem', backgroundColor: `${getRoleColor(u.role)}15`,
                                                    color: getRoleColor(u.role), borderRadius: '9999px',
                                                    fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase'
                                                }}>
                                                    {getRoleLabel(u.role)}
                                                </span>
                                            </td>
                                            <td style={{ color: '#64748b', fontSize: '0.875rem' }}>
                                                {new Date(u.created_at).toLocaleDateString()}
                                            </td>
                                            <td>
                                                <div className="table__actions">
                                                    {u.id !== user?.id && (
                                                        <>
                                                            <button
                                                                className="table__action-btn"
                                                                onClick={() => openEditModal(u)}
                                                                title="Edit User"
                                                                style={{ color: '#3b82f6' }}
                                                            >
                                                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                                </svg>
                                                            </button>
                                                            <button
                                                                className="table__action-btn"
                                                                onClick={() => openChangePasswordModal(u)}
                                                                title="Change Password"
                                                                style={{ color: '#f59e0b' }}
                                                            >
                                                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                                                                </svg>
                                                            </button>
                                                            <button
                                                                className="table__action-btn table__action-btn--delete"
                                                                onClick={() => handleDeleteUser(u.id, u.name)}
                                                                title="Delete User"
                                                            >
                                                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                </svg>
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Edit User Modal */}
            {editingUser && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', zIndex: 1000
                }}>
                    <div style={{
                        backgroundColor: 'white', borderRadius: '0.75rem',
                        width: '100%', maxWidth: '500px', padding: '1.5rem'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>
                                Edit User: {editingUser.name}
                            </h3>
                            <button onClick={closeEditModal} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 24, height: 24, color: '#64748b' }}>
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <form onSubmit={handleUpdateUser}>
                            <div className="form__group">
                                <label className="form__label form__label--required">Name</label>
                                <input
                                    className="form__input"
                                    type="text"
                                    value={editForm.name}
                                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="form__group">
                                <label className="form__label form__label--required">Email</label>
                                <input
                                    className="form__input"
                                    type="email"
                                    value={editForm.email}
                                    onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="form__group">
                                <label className="form__label form__label--required">Role</label>
                                <select
                                    className="form__input"
                                    value={editForm.role}
                                    onChange={(e) => setEditForm({...editForm, role: e.target.value})}
                                    required
                                >
                                    <option value="stock_manager">Stock Manager</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                                <button type="button" className="btn btn--secondary" onClick={closeEditModal}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn--primary" disabled={loading}>
                                    {loading ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Change Password Modal */}
            {changingPasswordUser && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', zIndex: 1000
                }}>
                    <div style={{
                        backgroundColor: 'white', borderRadius: '0.75rem',
                        width: '100%', maxWidth: '400px', padding: '1.5rem'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>
                                Change Password: {changingPasswordUser.name}
                            </h3>
                            <button onClick={closeChangePasswordModal} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 24, height: 24, color: '#64748b' }}>
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <form onSubmit={handleChangeUserPassword}>
                            <div className="form__group">
                                <label className="form__label form__label--required">New Password</label>
                                <input
                                    className="form__input"
                                    type="password"
                                    value={changePasswordForm.password}
                                    onChange={(e) => setChangePasswordForm({...changePasswordForm, password: e.target.value})}
                                    required
                                    minLength="8"
                                />
                            </div>
                            <div className="form__group">
                                <label className="form__label form__label--required">Confirm Password</label>
                                <input
                                    className="form__input"
                                    type="password"
                                    value={changePasswordForm.password_confirmation}
                                    onChange={(e) => setChangePasswordForm({...changePasswordForm, password_confirmation: e.target.value})}
                                    required
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                                <button type="button" className="btn btn--secondary" onClick={closeChangePasswordModal}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn--primary" disabled={loading}>
                                    {loading ? 'Changing...' : 'Change Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AccountSettings;
