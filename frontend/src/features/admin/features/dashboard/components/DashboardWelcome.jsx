import { FiTrendingUp } from "react-icons/fi";

export default function DashboardWelcome({ user, isSuperAdmin }) {
    return (
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
            <div>
                <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                    Welcome back, {user?.name || "Admin"} 👋
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Here's what's happening across your tours and bookings
                    system today.
                </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize text-gray-700">
                    Role: {user?.role?.replaceAll("_", " ") || "Admin"}
                </span>

                {isSuperAdmin && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <FiTrendingUp className="h-3.5 w-3.5" />
                        Super Admin Access
                    </span>
                )}
            </div>
        </section>
    );
}