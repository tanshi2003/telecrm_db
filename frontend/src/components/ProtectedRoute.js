import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

const ProtectedRoute = ({ allowedRoles, children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const token = localStorage.getItem('token');
  const currentRole = localStorage.getItem('role')?.toLowerCase();
  const hasAccess = Boolean(token && currentRole && allowedRoles.includes(currentRole));

  React.useEffect(() => {
    if (!hasAccess) {
      navigate('/login', { state: { from: location } });
    }
  }, [hasAccess, location, navigate]);

  // Render nothing without access, so the page never loads data before the redirect.
  return hasAccess ? children : null;
};

export default ProtectedRoute;