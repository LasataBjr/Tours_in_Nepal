
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAdminAuth } from "../features/admin/context/AdminAuthContext";

export default function AdminRoute() {
  const { user, isAuthenticated, loading } = useAdminAuth();
  const location = useLocation();

  // Wait until the initial authentication check finishes.
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-slate-600">
          Checking admin session...
        </p>
      </div>
    );
  }

  // Redirect users who are not logged in.
  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/admin/login"
        state={{ from: location }}
        replace
      />
    );
  }

  // Only active admin accounts can access the panel.
  const allowedRoles = ["admin", "super_admin"];

  if (
    user.status !== "active" ||
    !allowedRoles.includes(user.role)
  ) {
    return <Navigate to="/admin/login" replace />;
  }

  // Render the protected child route.
  return <Outlet />;
}