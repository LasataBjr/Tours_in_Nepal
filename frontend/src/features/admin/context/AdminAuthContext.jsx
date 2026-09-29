//Shared authentication state
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import adminAuthService from "../services/adminAuthService";

const AdminAuthContext = createContext(null);
const USER_KEY = "admin_user";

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

    // Restore the saved session when the app loads.
    useEffect(() => {
        const token = adminAuthService.getToken();

        if (!token) {
        setUser(null);
        localStorage.removeItem(USER_KEY);
        }

        setLoading(false);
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
        setUser(null);
        }
    };

    const value = {
        user,
        loading,
        isAuthenticated: Boolean(user && adminAuthService.getToken()),
        // Ensuring super_admin also passes true for admin privileges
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
        throw new Error(
        "useAdminAuth must be used inside AdminAuthProvider"
        );
    }

    return context;
    }