import { useState, useRef, useEffect } from "react";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useAdminSidebar } from "../context/AdminSidebarContext";
import { usePageTitleValue } from "../context/PageTitleContext";

import { FiLogOut, FiUser, FiMenu, FiLock, FiChevronDown } from "react-icons/fi";
import { useNavigate, Link } from "react-router-dom";

export default function AdminHeader() {
  const { user, logout } = useAdminAuth();
  const { toggle } = useAdminSidebar();
  const navigate = useNavigate();
  const { title, subtitle } = usePageTitleValue();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setDropdownOpen(false);
    await logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <header className="flex h-16 flex-shrink-0 items-center justify-between border-b border-border bg-surface px-4 shadow-xs sm:px-6 relative z-30">
      <div className="flex items-center gap-3">
        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={toggle}
          aria-label="Open menu"
          className="rounded-lg p-2 text-text-secondary transition hover:bg-light-accent hover:text-deep-navy lg:hidden"
        >
          <FiMenu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          {title && <h1 className="truncate text-base font-semibold text-deep-navy sm:text-lg">{title}</h1>}
          {subtitle && <p className="hidden truncate text-xs text-text-secondary sm:block">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Profile Dropdown Container */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2.5 rounded-xl border border-transparent p-1.5 transition hover:border-border hover:bg-light-accent focus:outline-none"
            aria-expanded={dropdownOpen}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-light-accent text-brand-blue transition-transform hover:scale-105">
              <FiUser className="h-4 w-4" />
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-semibold text-deep-navy">{user?.name || "Administrator"}</p>
              <p className="text-[10px] text-text-secondary">{user?.email || "admin@allnepaltour.com"}</p>
            </div>
            <FiChevronDown className={`h-3.5 w-3.5 text-text-secondary transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`} />
          </button>

          {/* Dropdown Menu */}
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-border bg-surface py-2 shadow-lg animate-in fade-in slide-in-from-top-2">
              <div className="border-b border-border px-4 py-2 sm:hidden">
                <p className="text-xs font-semibold text-deep-navy">{user?.name || "Administrator"}</p>
                <p className="text-[10px] text-text-secondary">{user?.email || "admin@allnepaltour.com"}</p>
              </div>

              <Link
                to="/admin/change-password"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-text-secondary transition-colors hover:bg-light-accent hover:text-deep-navy"
              >
                <FiLock className="h-4 w-4 text-brand-blue" />
                <span>Change Password</span>
              </Link>

              <div className="my-1 border-t border-border" />

              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 text-left"
              >
                <FiLogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}