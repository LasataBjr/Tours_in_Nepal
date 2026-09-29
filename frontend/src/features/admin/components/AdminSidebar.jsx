import { NavLink } from "react-router-dom";
import { 
  FiHome, 
  FiMap, 
  FiMessageSquare, 
  FiCalendar, 
  FiUsers, 
  FiSettings 
} from "react-icons/fi";

const navigation = [
  { name: "Dashboard", href: "/admin/dashboard", icon: FiHome },
  { name: "Packages", href: "/admin/packages", icon: FiMap },
  { name: "Testimonials", href: "/admin/testimonials", icon: FiMessageSquare },
  { name: "Bookings", href: "/admin/bookings", icon: FiCalendar },
  { name: "Customers", href: "/admin/customers", icon: FiUsers },
  { name: "Settings", href: "/admin/settings", icon: FiSettings },
];

export default function AdminSidebar() {
  return (
    <aside className="hidden lg:flex lg:flex-shrink-0">
      <div className="flex flex-col w-64 border-r border-gray-200 bg-white">
        {/* Brand Header */}
        <div className="flex items-center h-16 px-6 border-b border-gray-100 bg-gray-900 text-white">
          <span className="text-lg font-bold tracking-wider">Tours in Nepal</span>
          <span className="ml-2 rounded bg-emerald-600 px-1.5 py-0.5 text-xs font-semibold">CMS</span>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 flex flex-col overflow-y-auto pt-5 pb-4 px-4 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                  `group flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-colors ${
                    isActive
                      ? "bg-emerald-50 text-emerald-600"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`
                }
              >
                <Icon className="mr-3 h-5 w-5 flex-shrink-0" />
                {item.name}
              </NavLink>
            );
          })}
        </div>

        {/* Sidebar Footer info */}
        <div className="p-4 border-t border-gray-100 text-xs text-gray-400 text-center">
          v2.0 Production CMS
        </div>
      </div>
    </aside>
  );
}