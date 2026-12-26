import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, Command, LifeBuoy } from "lucide-react";

const Navbar = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));
  const navigate = useNavigate();

  useEffect(() => {
    const checkLoginStatus = () => setIsLoggedIn(!!localStorage.getItem("token"));
    window.addEventListener("storage", checkLoginStatus);
    const intervalId = window.setInterval(checkLoginStatus, 1000);
    return () => {
      window.removeEventListener("storage", checkLoginStatus);
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <nav className={`telecrm-navbar fixed top-0 left-0 w-full z-50 flex justify-between items-center ${isLoggedIn ? "logged-in" : ""}`}>
      <button type="button" className="public-brand" onClick={() => navigate(isLoggedIn ? "/admin" : "/landingpage")} aria-label="TeleCRM home">
        <span className="public-brand-mark" aria-hidden="true">
          <svg viewBox="0 0 40 40" role="img">
            <path d="M9 10.5h22v5H22v14h-5v-14H9z" fill="currentColor"/>
            <path d="M27.5 23.5h4v6h-4z" fill="#9CC2FF"/>
            <circle cx="29.5" cy="10.5" r="2.5" fill="#9CC2FF"/>
          </svg>
        </span>
        <span className="brand-lockup"><span className="brand-title">TeleCRM<span>.io</span></span><span className="brand-caption">LEAD MANAGEMENT, IN SYNC</span></span>
      </button>

      {isLoggedIn ? (
        <div className="navbar-workspace">
          <span className="navbar-workspace-dot" />
          <span>Workspace</span>
          <span className="navbar-workspace-divider" />
          <span className="navbar-workspace-label">TELECRM</span>
        </div>
      ) : (
        <div className="public-nav-actions">
          <button type="button" onClick={() => navigate("/landingpage")} className="nav-link-btn">About</button>
          <button type="button" onClick={() => navigate("/contact")} className="nav-link-btn">Contact</button>
          <button type="button" onClick={() => navigate("/login")} className="nav-link-btn login-link">Sign in <ArrowUpRight size={15} /></button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
