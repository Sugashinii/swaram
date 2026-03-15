import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { session, signOut } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    height: '70px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 5%',
    zIndex: 1000,
    transition: 'all 0.3s ease',
    background: scrolled ? 'rgba(10, 10, 10, 0.85)' : 'transparent',
    backdropFilter: scrolled ? 'blur(12px)' : 'none',
    borderBottom: scrolled ? '1px solid rgba(255,255,255,0.05)' : 'none',
  };

  const linkContainerStyle = {
    display: 'flex',
    gap: '2rem',
    alignItems: 'center',
  };

  const linkStyle = {
    fontFamily: "'Inter', sans-serif",
    color: 'var(--text-main)',
    fontWeight: '400',
    fontSize: '13px',
    letterSpacing: '1px',
    textTransform: 'uppercase',
    transition: 'color 0.2s',
  };

  const activeLinkStyle = {
    ...linkStyle,
    color: 'var(--primary)',
  };

  return (
    <nav style={navStyle}>
      <Link to="/" style={{ fontFamily: "'Syne', sans-serif", fontSize: '1.5rem', fontWeight: '800', letterSpacing: '-1px' }} className="text-gradient hover-scale">
        SWARAM
      </Link>

      <div style={linkContainerStyle}>
        <Link to="/discover" style={location.pathname === '/discover' ? activeLinkStyle : linkStyle} className="hover-scale">
          Discover
        </Link>
        <Link to="/impact" style={location.pathname === '/impact' ? activeLinkStyle : linkStyle} className="hover-scale">
          Impact
        </Link>
        
        {session ? (
          <>
            <Link to="/dashboard" style={location.pathname === '/dashboard' ? activeLinkStyle : linkStyle} className="hover-scale">
              Dashboard
            </Link>
            <button 
              onClick={signOut}
              style={{
                background: 'transparent',
                color: 'var(--text-muted)',
                fontWeight: '500',
              }}
              className="hover-scale"
            >
              Sign Out
            </button>
          </>
        ) : (
          <Link to="/onboarding" className="btn-primary hover-scale" style={{ textDecoration: 'none' }}>
            Artist Login
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
