import { Link } from "react-router-dom";
import {
    FiArrowUpRight,
    FiMap,
    FiMessageSquare,
    FiCompass,
    FiCalendar,
    FiBookOpen,
    FiGlobe,
} from "react-icons/fi";

const actions = [
    {
        label: "Manage Packages",
        to: "/admin/packages",
        icon: FiMap,
        hover: "hover:border-emerald-200 hover:bg-emerald-50",
    },
    {
        label: "Manage Bookings",
        to: "/admin/bookings",
        icon: FiCalendar,
        hover: "hover:border-blue-200 hover:bg-blue-50",
    },
    {
        label: "Destinations",
        to: "/admin/destinations",
        icon: FiGlobe,
        hover: "hover:border-purple-200 hover:bg-purple-50",
    },
    {
        label: "Manage Blogs",
        to: "/admin/blog",
        icon: FiBookOpen,
        hover: "hover:border-indigo-200 hover:bg-indigo-50",
    },
    {
        label: "Contact Inquiries",
        to: "/admin/contact-inquiries",
        icon: FiMessageSquare,
        hover: "hover:border-amber-200 hover:bg-amber-50",
    },
    {
        label: "Custom Trip Requests",
        to: "/admin/custom-trip-inquiries",
        icon: FiCompass,
        hover: "hover:border-blue-200 hover:bg-blue-50",
    },
];

export default function DashboardQuickActions() {
    return (
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
            <h3 className="mb-4 text-base font-semibold text-gray-900">
                Quick Management Links
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {actions.map((action) => {
                    const Icon = action.icon;

                    return (
                        <Link
                            key={action.label}
                            to={action.to}
                            className={`group flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3.5 transition-colors ${action.hover}`}
                        >
                            <span className="flex items-center gap-2.5 text-sm font-medium text-gray-700">
                                <Icon className="h-4 w-4 shrink-0 text-gray-500" />
                                {action.label}
                            </span>

                            <FiArrowUpRight className="h-4 w-4 shrink-0 text-gray-400 group-hover:text-gray-700" />
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}