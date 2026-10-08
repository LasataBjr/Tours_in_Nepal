import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import adminAuthService from "../services/adminAuthService";

const AdminAuthContext = createContext(null);
const USER_KEY = "admin_user";
const TOKEN_KEY = "auth_token";

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    // Use sessionStorage instead of localStorage
    const savedUser = sessionStorage.getItem(USER_KEY);

    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      sessionStorage.removeItem(USER_KEY);
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  // Restore session on initial mount
  useEffect(() => {
    const token = adminAuthService.getToken();

    if (!token) {
      setUser(null);
      sessionStorage.removeItem(USER_KEY);
    }

    setLoading(false);
  }, []);

  // Note: sessionStorage is isolated per tab, so window "storage" 
  // event listeners are no longer needed across tabs.

  const login = async (credentials) => {
    const loggedInUser = await adminAuthService.login(credentials);

    // Save user data in sessionStorage
    sessionStorage.setItem(USER_KEY, JSON.stringify(loggedInUser));
    setUser(loggedInUser);

    return loggedInUser;
  };

  const logout = async () => {
    try {
      await adminAuthService.logout();
    } finally {
      sessionStorage.removeItem(USER_KEY);
      sessionStorage.removeItem(TOKEN_KEY);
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