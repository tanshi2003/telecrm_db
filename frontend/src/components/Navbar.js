import React, { useContext, useState, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowUpRight, LogOut } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import UserSwitcher from "./UserSwitcher";

const getDashboardPath = (role) =>
  ({
    admin: "/admin",
    manager: "/manager-dashboard",
    caller: "/caller-dashboard",
    field_employee: "/field_employee-dashboard",
  }[role?.toLowerCase()] || "/landingpage");

const Navbar = () => {
  const { isLoggedIn, user } = useContext(AuthContext);
  const [showAccounts, setShowAccounts] = useState(false);
  const closeAccounts = useCallback(() => setShowAccounts(false), []);
  const navigate = useNavigate();
  const location = useLocation();
  const activeRole = user?.role || localStorage.getItem("role");
  const isPublicPage = ["/", "/landingpage", "/contact", "/login"].includes(location.pathname);

  const handleBrandClick = () => {
    navigate(isLoggedIn ? getDashboardPath(activeRole) : "/landingpage");
  };

  return (
    <nav className={`telecrm-navbar fixed top-0 left-0 w-full z-50 flex justify-between items-center ${isLoggedIn && !isPublicPage ? "logged-in" : ""}`}>
      <button type="button" className="public-brand" onClick={handleBrandClick} aria-label="TeleCRM home">
        <span className="public-brand-mark" aria-hidden="true">
          <svg viewBox="0 0 40 40" role="img">
            <path d="M9 10.5h22v5H22v14h-5v-14H9z" fill="currentColor"/>
            <path d="M27.5 23.5h4v6h-4z" fill="#9CC2FF"/>
            <circle cx="29.5" cy="10.5" r="2.5" fill="#9CC2FF"/>
          </svg>
        </span>
        <span className="brand-lockup">
          <span className="brand-title">TeleCRM<span>.io</span></span>
          <span className="brand-caption">LEAD MANAGEMENT, IN SYNC</span>
        </span>
      </button>

      {isLoggedIn && !isPublicPage ? (
        <div className="navbar-right">
          <div className="navbar-workspace">
            <span className="navbar-workspace-dot" />
            <span>Workspace</span>
            <span className="navbar-workspace-divider" />
            <span className="navbar-workspace-label">{activeRole ? activeRole.replace(/_/g, " ").toUpperCase() : "TELECRM"}</span>
          </div>
          <button
            type="button"
            onClick={() => setShowAccounts(true)}
            className="navbar-mobile-logout"
            aria-label="Switch account or log out"
            title="Switch account or log out"
          >
            <LogOut size={16} />
          </button>
          {showAccounts && <UserSwitcher onClose={closeAccounts} />}
        </div>
      ) : (
        <div className="public-nav-actions">
          <button type="button" onClick={() => navigate("/landingpage")} className="nav-link-btn">About</button>
          <button type="button" onClick={() => navigate("/contact")} className="nav-link-btn">Contact</button>
          {isLoggedIn ? (
            <button type="button" onClick={() => navigate(getDashboardPath(activeRole))} className="nav-link-btn login-link">
              Workspace <ArrowUpRight size={15} />
            </button>
          ) : (
            <button type="button" onClick={() => navigate("/login")} className="nav-link-btn login-link">
              Sign in <ArrowUpRight size={15} />
            </button>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
