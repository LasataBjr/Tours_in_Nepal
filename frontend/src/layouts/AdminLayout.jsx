import { Outlet } from "react-router-dom";
import AdminSidebar from "../features/admin/components/AdminSidebar";
import AdminHeader from "../features/admin/components/AdminHeader";
import AdminFooter from "../features/admin/components/AdminFooter";

export default function AdminLayout() {
  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Sidebar Navigation */}
      <AdminSidebar />

      {/* Main CMS Workspace Container */}
      <div className="flex flex-col flex-1 h-full overflow-hidden">
        <AdminHeader />

        {/* Scrollable Viewport */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-gray-50">
          <Outlet />
        </main>

        <AdminFooter />
      </div>
    </div>
  );
}