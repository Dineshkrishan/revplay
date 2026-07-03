import React, { useState, useEffect, useRef, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const TopBar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClick = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const handleLogout = () => {
        setOpen(false);
        logout();
        navigate('/login');
    };

    const handleDashboard = () => {
        setOpen(false);
        navigate('/dashboard');
    };

    if (!user) return null;

    const initial = user.username.charAt(0).toUpperCase();

    return (
        <div className="top-bar">
            <div className="top-bar-right" ref={dropdownRef}>
                {/* Avatar button */}
                <button
                    className="top-bar-avatar"
                    onClick={() => setOpen(prev => !prev)}
                    title={user.username}
                >
                    {initial}
                </button>

                {/* Dropdown */}
                {open && (
                    <div className="top-bar-dropdown">
                        <div className="top-bar-dropdown-user">
                            <span className="top-bar-dropdown-username">{user.username}</span>
                            <span className="top-bar-dropdown-role">{user.role}</span>
                        </div>
                        <div className="top-bar-dropdown-divider" />
                        {user.role === 'artist' && (
                            <button className="top-bar-dropdown-item" onClick={handleDashboard}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
                                    <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
                                </svg>
                                Artist Dashboard
                            </button>
                        )}
                        <button className="top-bar-dropdown-item top-bar-dropdown-item--danger" onClick={handleLogout}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
                            </svg>
                            Logout
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TopBar;
