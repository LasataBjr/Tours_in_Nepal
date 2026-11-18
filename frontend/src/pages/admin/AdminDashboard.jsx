import { useEffect, useState } from "react";

import { useAdminAuth } from "../../features/admin/context/AdminAuthContext";
import { usePageTitle } from "../../features/admin/context/PageTitleContext";

import DashboardWelcome from "../../features/admin/features/dashboard/components/DashboardWelcome";
import DashboardStats from "../../features/admin/features/dashboard/components/DashboardStats";
import DashboardQuickActions from "../../features/admin/features/dashboard/components/DashboardQuickActions";
import RecentContactInquiries from "../../features/admin/features/dashboard/components/RecentContactInquiries";

import { dashboardService } from "../../features/admin/features/dashboard/services/dashboardService";

export default function AdminDashboard() {
  usePageTitle(
    "Admin Dashboard",
    "Overview of your tours and bookings system"
  );

  const { user, isSuperAdmin } = useAdminAuth();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchDashboard() {
      try {
        setLoading(true);
        setError("");

        const response = await dashboardService.getDashboard();

        if (isMounted && response.success) {
          setStats(response.data.stats);
        } else if (isMounted) {
          setError("Unable to load dashboard statistics.");
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.message || "Failed to load dashboard statistics."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <DashboardWelcome
        user={user}
        isSuperAdmin={isSuperAdmin}
      />

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <DashboardStats
        stats={stats}
        loading={loading}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DashboardQuickActions />

        <RecentContactInquiries />
      </div>
    </div>
  );
}