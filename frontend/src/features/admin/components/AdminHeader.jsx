import { useAdminAuth } from "../context/AdminAuthContext";
import { FiLogOut, FiUser } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

export default function AdminHeader() {
  const { user, logout } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <header className="flex h-16 flex-shrink-0 items-center justify-between border-b border-border bg-surface px-6 shadow-xs">
      <div className="flex items-center gap-3">
        <h1 className="text-lg font-semibold text-deep-navy">
          Welcome back, <span className="text-brand-blue">{user?.name || "Admin"}</span>
        </h1>
        {/* {user?.role && (
          <span className="rounded-full border border-brand-blue/20 bg-light-accent px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider text-brand-blue">
            {user.role.replace("_", " ")}
          </span>
        )} */}
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 border-l border-border pl-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-light-accent text-brand-blue transition-transform hover:scale-105">
            <FiUser className="h-4 w-4" />
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-medium text-deep-navy">{user?.name}</p>
            <p className="text-xs text-text-secondary">{user?.email}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          title="Sign out"
          className="group flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text-secondary transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
        >
          <FiLogOut className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}