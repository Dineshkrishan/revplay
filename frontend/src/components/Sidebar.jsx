import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Home, Search, Library, Heart } from 'lucide-react';

const Sidebar = () => {

    const navItemStyle = (isActive) => ({
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        fontSize: 14,
        fontWeight: 700,
        padding: '10px 12px',
        borderRadius: 6,
        cursor: 'pointer',
        textDecoration: 'none',
        transition: 'background 0.15s, color 0.15s',
        color: isActive ? '#ffffff' : '#b3b3b3',
        background: isActive ? '#ffffff1a' : 'transparent',
    });

    return (
        <nav className="sidebar h-full" style={{ display: 'flex', flexDirection: 'column', padding: '16px 12px', gap: 8, overflowY: 'auto' }}>

            {/* Logo + Brand */}
            <Link
                to="/"
                style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '8px 12px 20px',
                    textDecoration: 'none',
                }}
            >
                <img
                    src="/logo.PNG"
                    alt="RevPlay"
                    style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                />
                <span style={{ color: '#fff', fontSize: 17, fontWeight: 900, fontFamily: "'Gotham Black', sans-serif", letterSpacing: '-0.3px' }}>
                    RevPlay
                </span>
            </Link>

            {/* Primary Navigation */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <NavLink to="/" end style={({ isActive }) => navItemStyle(isActive)}
                    onMouseEnter={e => { if (e.currentTarget.style.color !== '#ffffff') { e.currentTarget.style.color = '#fff'; e.currentTarget.style.background = '#ffffff12'; } }}
                    onMouseLeave={e => { const active = e.currentTarget.getAttribute('data-active') === 'true'; if (!active) { e.currentTarget.style.color = '#b3b3b3'; e.currentTarget.style.background = 'transparent'; } }}
                >
                    {({ isActive }) => (
                        <>
                            <span style={{
                                width: 40, height: 40, borderRadius: 8,
                                background: isActive ? '#fff' : '#282828',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0, transition: 'background 0.15s'
                            }}>
                                <Home size={22} style={{ color: isActive ? '#000' : '#fff' }} className={isActive ? 'fill-current' : ''} />
                            </span>
                            Home
                        </>
                    )}
                </NavLink>

                <NavLink to="/search" style={({ isActive }) => navItemStyle(isActive)}>
                    {({ isActive }) => (
                        <>
                            <span style={{
                                width: 40, height: 40, borderRadius: 8,
                                background: '#282828',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0,
                            }}>
                                <Search size={22} style={{ color: '#fff' }} />
                            </span>
                            Search
                        </>
                    )}
                </NavLink>

                <NavLink to="/library" style={({ isActive }) => navItemStyle(isActive)}>
                    {({ isActive }) => (
                        <>
                            <span style={{
                                width: 40, height: 40, borderRadius: 8,
                                background: '#282828',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0,
                            }}>
                                <Library size={22} style={{ color: '#fff' }} />
                            </span>
                            Your Library
                        </>
                    )}
                </NavLink>

                <NavLink to="/liked" style={({ isActive }) => navItemStyle(isActive)}>
                    {({ isActive }) => (
                        <>
                            <span style={{
                                width: 40, height: 40, borderRadius: 8,
                                background: 'linear-gradient(135deg, #450af5, #c4efd9)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0,
                            }}>
                                <Heart size={22} style={{ color: '#fff' }} className="fill-white" />
                            </span>
                            Liked Songs
                        </>
                    )}
                </NavLink>
            </div>

        </nav>
    );
};

export default Sidebar;
