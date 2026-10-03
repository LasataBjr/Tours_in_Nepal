import { useAdminAuth } from "../../features/admin/context/AdminAuthContext";
import { FiMap, FiCalendar, FiMessageSquare, FiUsers, FiTrendingUp, FiArrowUpRight } from "react-icons/fi";
import { Link } from "react-router-dom";
import { usePageTitle } from "../../features/admin/context/PageTitleContext";

export default function AdminDashboard() {
  usePageTitle('Admin Dashboard', 'Overview of your tours & bookings system');
  const { user, isSuperAdmin } = useAdminAuth();

  // Mock stat cards — you can easily tie these to real API counts later
  const stats = [
    { name: "Total Tour Packages", value: "12", icon: FiMap, change: "+2 this month", color: "bg-emerald-50 text-emerald-600 border-emerald-100" },
    { name: "Active Bookings", value: "28", icon: FiCalendar, change: "+12% vs last month", color: "bg-blue-50 text-blue-600 border-blue-100" },
    { name: "Customer Inquiries", value: "14", icon: FiMessageSquare, change: "4 pending review", color: "bg-amber-50 text-amber-600 border-amber-100" },
    { name: "Total Customers", value: "154", icon: FiUsers, change: "+8 new today", color: "bg-purple-50 text-purple-600 border-purple-100" },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-white p-6 shadow-xs border border-gray-200 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            Welcome back, {user?.name || "Admin"} 👋
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Here's what's happening across your tours and bookings system today.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700 capitalize">
            Role: {user?.role?.replace("_", " ") || "Admin"}
          </span>
          {isSuperAdmin && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
              <FiTrendingUp className="h-3.5 w-3.5" /> Super Admin Access
            </span>
          )}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="overflow-hidden rounded-2xl bg-white p-5 shadow-xs border border-gray-200">
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-3 border ${stat.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                  {stat.change}
                </span>
              </div>
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                <p className="text-2xl font-bold tracking-tight text-gray-900 mt-1">{stat.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions / Recent Overview Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-6 shadow-xs border border-gray-200">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Quick Management Links</h3>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/admin/packages" className="flex items-center justify-between p-3.5 rounded-xl border border-gray-100 bg-gray-50 hover:bg-emerald-50 hover:border-emerald-200 transition-colors group">
              <span className="text-sm font-medium text-gray-700 group-hover:text-emerald-700">Manage Packages</span>
              <FiArrowUpRight className="h-4 w-4 text-gray-400 group-hover:text-emerald-600" />
            </Link>
            <Link to="/admin/testimonials" className="flex items-center justify-between p-3.5 rounded-xl border border-gray-100 bg-gray-50 hover:bg-emerald-50 hover:border-emerald-200 transition-colors group">
              <span className="text-sm font-medium text-gray-700 group-hover:text-emerald-700">Testimonials</span>
              <FiArrowUpRight className="h-4 w-4 text-gray-400 group-hover:text-emerald-600" />
            </Link>
            <Link to="/admin/bookings" className="flex items-center justify-between p-3.5 rounded-xl border border-gray-100 bg-gray-50 hover:bg-emerald-50 hover:border-emerald-200 transition-colors group">
              <span className="text-sm font-medium text-gray-700 group-hover:text-emerald-700">View Bookings</span>
              <FiArrowUpRight className="h-4 w-4 text-gray-400 group-hover:text-emerald-600" />
            </Link>
            <Link to="/admin/customers" className="flex items-center justify-between p-3.5 rounded-xl border border-gray-100 bg-gray-50 hover:bg-emerald-50 hover:border-emerald-200 transition-colors group">
              <span className="text-sm font-medium text-gray-700 group-hover:text-emerald-700">Customers List</span>
              <FiArrowUpRight className="h-4 w-4 text-gray-400 group-hover:text-emerald-600" />
            </Link>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-xs border border-gray-200 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 mb-2">System Status</h3>
            <p className="text-sm text-gray-500 mb-4">API connection to Laravel backend is stable and running smoothly.</p>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm py-2 border-b border-gray-100">
                <span className="text-gray-600">Database Connection</span>
                <span className="font-semibold text-emerald-600">Connected</span>
              </div>
              <div className="flex items-center justify-between text-sm py-2 border-b border-gray-100">
                <span className="text-gray-600">Sanctum Authentication</span>
                <span className="font-semibold text-emerald-600">Active</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-4">Logged in as {user?.email}</p>
        </div>
      </div>
    </div>
  );
}