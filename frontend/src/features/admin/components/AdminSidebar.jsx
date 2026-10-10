import { NavLink } from "react-router-dom";
import { FiHome, FiMap, FiMessageSquare, FiCalendar, FiUsers, FiSettings, FiX, FiBookOpen, FiImage, FiCompass, FiPercent, FiFolder, FiFileText } from "react-icons/fi";
import { useAdminSidebar } from "../context/AdminSidebarContext";
import faviconLogo from "../../../assets/images/favicon-48x48.png";

const navigation = [
  { name: "Dashboard", href: "/admin/dashboard", icon: FiHome },
  { name: "Packages", href: "/admin/packages", icon: FiMap },
  { name: "Destinations", href: "/admin/destinations", icon: FiCompass },
  { name: "CMS Pages", href: "/admin/pages", icon: FiFileText }, // <-- Added Pages Navigation
  { name: "Blogs", href: "/admin/blog-posts", icon: FiBookOpen },
  { name: "Media Library", href: "/admin/media", icon: FiImage },
  { name: "Testimonials", href: "/admin/testimonials", icon: FiMessageSquare },
  { name: "Bookings", href: "/admin/bookings", icon: FiCalendar },
  { name: "Customers", href: "/admin/customers", icon: FiUsers },
  { name: "Categories", href: "/admin/categories", icon: FiFolder },
  { name: "Offers", href: "/admin/offers", icon: FiPercent },
  { name: "Settings", href: "/admin/settings", icon: FiSettings },
];

function SidebarContent({ onLinkClick, onClose }) {
  return (
    <div className="flex h-full w-64 flex-col border-r border-border bg-surface">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-border bg-deep-navy px-6 text-white">
        <div className="flex items-center gap-2">
          <img src={faviconLogo} alt="" className="h-7 w-7" />
          <span className="text-sm font-bold tracking-wide">Tours in Nepal</span>
          <span className="rounded bg-brand-blue px-1.5 py-0.5 text-[10px] font-semibold">CMS</span>
        </div>
        {/* Close button — mobile drawer only */}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="text-white/70 transition hover:text-white lg:hidden"
          >
            <FiX className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Nav links */}
      <div className="flex-1 space-y-1 overflow-y-auto px-4 pb-4 pt-5">
        {navigation.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.href}
              onClick={onLinkClick}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl border-l-4 px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "border-brand-blue bg-light-accent text-brand-blue"
                    : "border-transparent text-text-secondary hover:border-brand-blue/30 hover:bg-light-accent hover:text-deep-navy"
                }`
              }
            >
              <Icon className="h-5 w-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110" />
              {item.name}
            </NavLink>
          );
        })}
      </div>

      <div className="border-t border-border p-4 text-center text-xs text-text-secondary">
        v2.0 Production CMS
      </div>
    </div>
  );
}

export default function AdminSidebar() {
  const { isOpen, close } = useAdminSidebar();

  return (
    <>
      {/* Desktop — static, always visible at lg+ */}
      <aside className="hidden lg:flex lg:flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile — slide-in drawer with backdrop, only rendered below lg */}
      <div className={`fixed inset-0 z-50 lg:hidden ${isOpen ? "" : "pointer-events-none"}`}>
        <div
          className={`absolute inset-0 bg-deep-navy/50 transition-opacity duration-300 ${
            isOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={close}
        />
        <div
          className={`absolute inset-y-0 left-0 transition-transform duration-300 ease-in-out ${
            isOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <SidebarContent onLinkClick={close} onClose={close} />
        </div>
      </div>
    </>
  );
}