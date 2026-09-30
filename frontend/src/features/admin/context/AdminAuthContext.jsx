import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import adminAuthService from "../services/adminAuthService";

const AdminAuthContext = createContext(null);
const USER_KEY = "admin_user";
const TOKEN_KEY = "auth_token"; // Match whatever key your service uses

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem(USER_KEY);

    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      localStorage.removeItem(USER_KEY);
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  // Restore session on initial mount
  useEffect(() => {
    const token = adminAuthService.getToken();

    if (!token) {
      setUser(null);
      localStorage.removeItem(USER_KEY);
    }

    setLoading(false);
  }, []);

  // Synchronize logout across multiple browser tabs
  useEffect(() => {
    const handleStorageChange = (event) => {
      // If auth_token is removed or cleared in another tab, log out here too
      if (event.key === TOKEN_KEY && !event.newValue) {
        localStorage.removeItem(USER_KEY);
        setUser(null);
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const login = async (credentials) => {
    const loggedInUser = await adminAuthService.login(credentials);

    localStorage.setItem(USER_KEY, JSON.stringify(loggedInUser));
    setUser(loggedInUser);

    return loggedInUser;
  };

  const logout = async () => {
    try {
      await adminAuthService.logout();
    } finally {
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user && adminAuthService.getToken()),
    isAdmin: user?.role === "admin" || user?.role === "super_admin",
    isSuperAdmin: user?.role === "super_admin",
    login,
    logout,
  };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);

  if (!context) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  }

  return context;
}