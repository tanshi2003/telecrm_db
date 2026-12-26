// src/context/AuthContext.js
import { createContext, useState, useEffect } from "react";

const readStoredAuth = () => {
  try {
    const token = localStorage.getItem("token");
    const rawUser = localStorage.getItem("user");
    const role = localStorage.getItem("role");
    const parsedUser = rawUser ? JSON.parse(rawUser) : null;

    if (token && role) {
      return {
        user: { ...(parsedUser || {}), role },
        isLoggedIn: true,
      };
    }
  } catch (err) {
    console.error("Failed to read auth state from storage:", err);
  }
  return { user: null, isLoggedIn: false };
};

export const AuthContext = createContext({
  user: null,
  isLoggedIn: false,
  login: () => {},
  logout: () => {},
});

export const AuthProvider = ({ children }) => {
  const initialAuth = readStoredAuth();
  const [user, setUser] = useState(initialAuth.user);
  const [isLoggedIn, setIsLoggedIn] = useState(initialAuth.isLoggedIn);

  useEffect(() => {
    const syncFromStorage = () => {
      const next = readStoredAuth();
      setUser(next.user);
      setIsLoggedIn(next.isLoggedIn);
    };

    window.addEventListener("storage", syncFromStorage);
    return () => window.removeEventListener("storage", syncFromStorage);
  }, []);

  const login = ({ token, role, user: nextUser }) => {
    localStorage.setItem("token", token);
    localStorage.setItem("role", role);
    localStorage.setItem("user", JSON.stringify(nextUser));
    setUser({ ...(nextUser || {}), role });
    setIsLoggedIn(true);
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
    setIsLoggedIn(false);
  };

  return (
    <AuthContext.Provider value={{ user, isLoggedIn, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
