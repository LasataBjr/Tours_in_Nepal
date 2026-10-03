import { Outlet } from "react-router-dom";
import AdminSidebar from "../features/admin/components/AdminSidebar";
import AdminHeader from "../features/admin/components/AdminHeader";
import AdminFooter from "../features/admin/components/AdminFooter";
import { AdminSidebarProvider } from "../features/admin/context/AdminSidebarContext";
import { PageTitleProvider } from "../features/admin/context/PageTitleContext";

export default function AdminLayout() {
  return (
    <AdminSidebarProvider>
      <PageTitleProvider>
        <div className="flex h-screen overflow-hidden bg-page-bg">
          <AdminSidebar />

          <div className="flex h-full flex-1 flex-col overflow-hidden">
            <AdminHeader />

            <main className="flex-1 overflow-y-auto bg-page-bg p-4 sm:p-6 lg:p-8">
              <Outlet />
            </main>

            <AdminFooter />
          </div>
        </div>
      </PageTitleProvider>
    </AdminSidebarProvider>
  );
}