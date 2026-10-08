import { Outlet, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import AdminSidebar from "../features/admin/components/AdminSidebar";
import AdminHeader from "../features/admin/components/AdminHeader";
import AdminFooter from "../features/admin/components/AdminFooter";
import { AdminSidebarProvider } from "../features/admin/context/AdminSidebarContext";
import { PageTitleProvider } from "../features/admin/context/PageTitleContext";
import api from "../api/axios";

export default function AdminLayout() {
    const [isChecking, setIsChecking] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        async function verifyAuth() {
            // Check sessionStorage
            const token =
                sessionStorage.getItem('auth_token') ||
                sessionStorage.getItem('token') ||
                sessionStorage.getItem('admin_token');

            if (!token) {
                navigate("/admin/login", { replace: true });
                return;
            }

            try {
                await api.get("/v1/admin/me");
                setIsChecking(false);
            } catch (err) {
                console.error("Session verification failed:", err);
                sessionStorage.clear();
                navigate("/admin/login", { replace: true });
            }
        }

        verifyAuth();
    }, [navigate]);

    if (isChecking) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-50">
                <div className="text-sm font-medium text-slate-500 animate-pulse">
                    Verifying session...
                </div>
            </div>
        );
    }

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