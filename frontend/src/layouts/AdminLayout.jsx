import { Outlet } from "react-router-dom";
import AdminSidebar from "../features/admin/components/AdminSidebar";
import AdminHeader from "../features/admin/components/AdminHeader";
import AdminFooter from "../features/admin/components/AdminFooter";
import { AdminSidebarProvider } from "../features/admin/context/AdminSidebarContext"; 

export default function AdminLayout() {
  return (    
    <AdminSidebarProvider>
      {/* Wrap the entire layout structure with the Provider */}
      <div className="flex h-screen bg-gray-100 overflow-hidden">
        {/* Sidebar now has access to the context because it's inside the provider */}
        <AdminSidebar />

        <div className="flex flex-col flex-1 h-full overflow-hidden">
          <AdminHeader />

          <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-gray-50">
            <Outlet />
          </main>

          <AdminFooter />
        </div>
      </div>
    </AdminSidebarProvider>
  );
}