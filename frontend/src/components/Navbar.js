import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const Navbar = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));
  const navigate = useNavigate();

  useEffect(() => {
    const checkLoginStatus = () => setIsLoggedIn(!!localStorage.getItem('token'));
    window.addEventListener('storage', checkLoginStatus);
    const intervalId = setInterval(checkLoginStatus, 1000);
    return () => {
      window.removeEventListener('storage', checkLoginStatus);
      clearInterval(intervalId);
    };
  }, []);

  return (
    <nav className={`telecrm-navbar fixed top-0 left-0 w-full z-50 flex justify-between items-center ${isLoggedIn ? 'logged-in' : ''}`}>
      <button type="button" className="public-brand" onClick={() => navigate('/landingpage')} aria-label="TeleCRM home">
        <span className="public-brand-mark">T</span>
        <span className="brand-title">TeleCRM<span>.io</span></span>
      </button>
      {!isLoggedIn && (
        <div className="public-nav-actions">
          <button type="button" onClick={() => navigate('/landingpage')} className="nav-link-btn">About</button>
          <button type="button" onClick={() => navigate('/contact')} className="nav-link-btn">Contact</button>
          <button type="button" onClick={() => navigate('/login')} className="nav-link-btn login-link">
            Sign in <ArrowRight size={15} />
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
