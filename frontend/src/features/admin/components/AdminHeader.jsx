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
    <header className="flex h-16 flex-shrink-0 items-center justify-between border-b border-gray-200 bg-white px-6 shadow-xs">
      <div className="flex items-center gap-3">
        <h1 className="text-lg font-semibold text-gray-800">
          Welcome back, <span className="text-emerald-600">{user?.name || "Admin"}</span>
        </h1>
        {user?.role && (
          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider text-blue-700 border border-blue-200">
            {user.role.replace("_", " ")}
          </span>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 border-l border-gray-200 pl-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-600">
            <FiUser className="h-4 w-4" />
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-medium text-gray-900">{user?.name}</p>
            <p className="text-xs text-gray-500">{user?.email}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          title="Sign Out"
          className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-red-50 hover:border-red-200 hover:text-red-600"
        >
          <FiLogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}