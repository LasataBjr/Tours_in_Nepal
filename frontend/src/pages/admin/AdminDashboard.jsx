import { useEffect, useState } from "react";
import { useAdminAuth } from "../../features/admin/context/AdminAuthContext";
import { FiMap, FiCalendar, FiMessageSquare, FiUsers, FiTrendingUp, FiArrowUpRight, FiMail, FiCompass, FiClock } from "react-icons/fi";
import { Link } from "react-router-dom";
import { usePageTitle } from "../../features/admin/context/PageTitleContext";
import { contactInquiryService } from "../../features/admin/features/contact/services/contactInquiryService";
import ContactInquiryStatusBadge from "../../features/admin/features/contact/components/ContactInquiryStatusBadge";

export default function AdminDashboard() {
  usePageTitle('Admin Dashboard', 'Overview of your tours & bookings system');
  const { user, isSuperAdmin } = useAdminAuth();

  const [recentContactInquiries, setRecentContactInquiries] = useState([]);
  const [contactTotal, setContactTotal] = useState("14");
  const [loadingContacts, setLoadingContacts] = useState(true);

  // Fetch recent contact inquiries and total count for dashboard metrics
  useEffect(() => {
    async function fetchDashboardData() {
      try {
        setLoadingContacts(true);
        const response = await contactInquiryService.getAll({ per_page: 5 });
        const paginator = response.data;
        
        setRecentContactInquiries(paginator?.data || []);
        if (paginator?.total !== undefined) {
          setContactTotal(String(paginator.total));
        }
      } catch (err) {
        console.error("Failed to load contact inquiries summary for dashboard:", err);
      } finally {
        setLoadingContacts(false);
      }
    }

    fetchDashboardData();
  }, []);

  // Stats cards grid
  const stats = [
    { name: "Total Tour Packages", value: "12", icon: FiMap, change: "+2 this month", color: "bg-emerald-50 text-emerald-600 border-emerald-100" },
    { name: "Active Bookings", value: "28", icon: FiCalendar, change: "+12% vs last month", color: "bg-blue-50 text-blue-600 border-blue-100" },
    { name: "Contact Inquiries", value: contactTotal, icon: FiMessageSquare, change: "Requires review", color: "bg-amber-50 text-amber-600 border-amber-100" },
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

      {/* Quick Actions & Links Section */}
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
            <Link to="/admin/contact-inquiries" className="flex items-center justify-between p-3.5 rounded-xl border border-gray-100 bg-gray-50 hover:bg-amber-50 hover:border-amber-200 transition-colors group">
              <span className="text-sm font-medium text-gray-700 group-hover:text-amber-700">Contact Inquiries</span>
              <FiMail className="h-4 w-4 text-gray-400 group-hover:text-amber-600" />
            </Link>
            <Link to="/admin/custom-trip-inquiries" className="flex items-center justify-between p-3.5 rounded-xl border border-gray-100 bg-gray-50 hover:bg-blue-50 hover:border-blue-200 transition-colors group">
              <span className="text-sm font-medium text-gray-700 group-hover:text-blue-700">Custom Trip Requests</span>
              <FiCompass className="h-4 w-4 text-gray-400 group-hover:text-blue-600" />
            </Link>
          </div>
        </div>

        {/* Recent Contact Inquiries Summary Widget */}
        <div className="rounded-2xl bg-white p-6 shadow-xs border border-gray-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-gray-900">Recent Contact Messages</h3>
              <Link to="/admin/contact-inquiries" className="text-xs font-semibold text-blue-600 hover:underline">
                View All →
              </Link>
            </div>

            {loadingContacts ? (
              <p className="text-sm text-gray-500 py-6 text-center">Loading inquiries...</p>
            ) : recentContactInquiries.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {recentContactInquiries.slice(0, 3).map((item) => (
                  <div key={item.id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{item.name}</p>
                      <p className="text-xs text-gray-500 truncate max-w-[220px]">{item.subject}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <ContactInquiryStatusBadge status={item.status} />
                      <Link 
                        to={`/admin/contact-inquiries/${item.id}`}
                        className="rounded-lg border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Open
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 py-6 text-center">No contact inquiries found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}