import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Header = ({ onMenuClick }) => {
    const { user, logout } = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
    };

    return (
        <header className="header">
            <div className="header__left">
                <button className="header__toggle" onClick={onMenuClick}>
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>

                <div className="header__search">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input type="text" placeholder="Search..." readOnly />
                </div>
            </div>

            <div className="header__right">
                <div className="header__dropdown">
                    <button
                        className="header__avatar"
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    >
                        <div className="header__avatar-img">
                            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <div className="header__avatar-info">
                            <div className="header__avatar-name">{user?.name}</div>
                            <div className="header__avatar-role">{user?.role}</div>
                        </div>
                        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>

                    <div className={`header__dropdown-menu ${isDropdownOpen ? 'header__dropdown-menu--open' : ''}`}>
                        <div className="header__dropdown-item" onClick={handleLogout}>
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            Logout
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
