import React, { useState, useContext, useEffect, useRef } from "react";
import { LayoutDashboard, Search, PlusCircle, FileText, Activity, BarChart2, Menu, ChevronLeft, LogOut } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const getDashboardPath = (r) =>
  ({
    admin: "/admin",
    manager: "/manager-dashboard",
    caller: "/caller-dashboard",
    field_employee: "/field_employee-dashboard",
  }[r?.toLowerCase()] || "/");

const formatRole = (r) =>
  r
    ? r
        .toLowerCase()
        .split("_")
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(" ")
    : "";

const Sidebar = ({ user }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showDropdown, setShowDropdown] = useState(false);
  const profileRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useContext(AuthContext);

  const localUser = (() => {
    try {
      return user?.name ? user : JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return user || {};
    }
  })();

  const role = (user?.role || localStorage.getItem("role") || "").toLowerCase();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    setShowDropdown(false);
    logout();
    navigate("/login");
  };

  const campaignsPath = role === "manager" ? "/manager/campaigns" : "/admin/campaigns1";

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: getDashboardPath(role), exact: true },
    { icon: Search, label: "Search", path: "/search", allowedRoles: ["admin", "manager", "caller", "field_employee"] },
    { icon: PlusCircle, label: "Add Leads", path: role === "caller" || role === "field_employee" ? "/addlead" : "/Lead1", allowedRoles: ["admin", "manager", "caller", "field_employee"] },
    { icon: FileText, label: "Campaigns", path: campaignsPath, allowedRoles: ["admin", "manager"] },
    { icon: Activity, label: "Activities", path: "/activities", allowedRoles: ["admin", "manager", "caller", "field_employee"] },
    { icon: BarChart2, label: "Reports", path: "/reports", allowedRoles: ["admin", "manager", "caller", "field_employee"] },
  ];

  const isActive = (path, exact) => {
    if (!path) return false;
    if (exact) return location.pathname === path;
    return location.pathname === path || location.pathname.startsWith(path + "/");
  };

  const initials = (localUser?.name || "User")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <aside className={`telecrm-sidebar fixed left-0 z-40 flex flex-col transition-all duration-200 ${isExpanded ? "expanded" : "collapsed"}`}>
      <div className="sidebar-welcome flex items-center justify-between gap-2">
        {isExpanded && <span>Workspace</span>}
        <button
          type="button"
          aria-label="Toggle sidebar"
          onClick={() => setIsExpanded(!isExpanded)}
          className="sidebar-toggle-btn border-0 bg-transparent text-slate-500 p-1.5 rounded-lg hover:bg-blue-50"
        >
          {isExpanded ? <ChevronLeft size={17} /> : <Menu size={18} />}
        </button>
      </div>

      <nav className="sidebar-menu flex-1" aria-label="Workspace navigation">
        {menuItems
          .filter((i) => !i.allowedRoles || i.allowedRoles.includes(role))
          .map(({ icon: Icon, label, path, exact }) => (
            <button
              type="button"
              key={label}
              title={!isExpanded ? label : undefined}
              className={`sidebar-item border-0 text-left ${isActive(path, exact) ? "active" : ""}`}
              onClick={() => navigate(path)}
            >
              <Icon size={18} strokeWidth={2} className="shrink-0" />
              {isExpanded && <span>{label}</span>}
            </button>
          ))}
      </nav>

      <div className="sidebar-profile relative" ref={profileRef}>
        <button
          type="button"
          className={`sidebar-profile-trigger w-full flex items-center gap-3 border-0 bg-transparent rounded-lg text-left hover:bg-slate-50 p-2 ${isExpanded ? "" : "justify-center"}`}
          onClick={() => setShowDropdown(!showDropdown)}
          title={!isExpanded ? `${localUser?.name || "User"} (${formatRole(role)})` : undefined}
        >
          <div className="profile-avatar w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0">
            {initials || "U"}
          </div>
          {isExpanded && (
            <div className="sidebar-profile-meta min-w-0">
              <div className="profile-name text-sm truncate">{localUser?.name || "User"}</div>
              <div className="profile-role">{formatRole(role)}</div>
            </div>
          )}
        </button>

        {showDropdown && (
          <div className="sidebar-profile-dropdown">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2 text-left text-sm text-red-600 hover:bg-red-50 rounded-lg px-3 py-2 border-0 bg-transparent"
            >
              <LogOut size={16} />
              <span>Sign out</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;