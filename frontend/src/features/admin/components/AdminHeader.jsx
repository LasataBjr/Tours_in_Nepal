import { useState, useRef, useEffect } from "react";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useAdminSidebar } from "../context/AdminSidebarContext";
import { usePageTitleValue } from "../context/PageTitleContext";

import { FiLogOut, FiUser, FiMenu, FiLock, FiChevronDown, FiMail, FiArrowRight, FiClock } from "react-icons/fi";
import { useNavigate, Link } from "react-router-dom";
import { getAdminInquiries } from "../features/custom-inquiry/services/customTripInquiryService";

export default function AdminHeader() {
  const { user, logout } = useAdminAuth();
  const { toggle } = useAdminSidebar();
  const navigate = useNavigate();
  const { title, subtitle } = usePageTitleValue();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [inquiryDropdownOpen, setInquiryDropdownOpen] = useState(false);
  
  const [recentInquiries, setRecentInquiries] = useState([]);
  const [hasNewInquiries, setHasNewInquiries] = useState(false);
  
  const dropdownRef = useRef(null);
  const inquiryDropdownRef = useRef(null);

  // Fetch recent custom trip inquiries for notification dropdown & status indicator
  useEffect(() => {
    async function fetchRecentInquiries() {
      try {
        const res = await getAdminInquiries({ per_page: 5 });
        const list = res?.data || [];
        
        // Take top 3 for the preview dropdown
        setRecentInquiries(list.slice(0, 3));
        
        // Check if any of the retrieved inquiries have status "new"
        const isNewAvailable = list.some((item) => item.status === "new");
        setHasNewInquiries(isNewAvailable);
      } catch (err) {
        console.error("Failed to load header inquiry notifications:", err);
      }
    }

    fetchRecentInquiries();
    // Refresh inquiry status every 60 seconds
    const interval = setInterval(fetchRecentInquiries, 60000);
    return () => clearInterval(interval);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
      if (inquiryDropdownRef.current && !inquiryDropdownRef.current.contains(event.target)) {
        setInquiryDropdownOpen(false);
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

      <div className="flex items-center gap-3">
        {/* Custom Trip Inquiries Dropdown Container */}
        <div 
          className="relative" 
          ref={inquiryDropdownRef}
          onMouseEnter={() => setInquiryDropdownOpen(true)}
          onMouseLeave={() => setInquiryDropdownOpen(false)}
        >
          <button
            onClick={() => navigate("/admin/custom-trip-inquiries")}
            className="relative rounded-xl p-2.5 text-text-secondary transition hover:bg-light-accent hover:text-deep-navy focus:outline-none"
            title="Custom Trip Inquiries"
          >
            <FiMail className="h-5 w-5" />
            
            {/* Show green pinging dot ONLY if there are "new" inquiries */}
            {hasNewInquiries && (
              <span className="absolute top-2 right-2 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            )}
          </button>

          {/* Hover Notification Dropdown */}
          {inquiryDropdownOpen && (
            <div className="absolute right-0 top-full w-80 rounded-2xl border border-border bg-surface shadow-xl animate-in fade-in slide-in-from-top-2 overflow-hidden z-50">
              <div className="flex items-center justify-between border-b border-border px-4 py-3 bg-slate-50/50">
                <span className="text-xs font-bold uppercase tracking-wider text-deep-navy">Latest Trip Inquiries</span>
                {hasNewInquiries && (
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600 border border-emerald-200">
                    New Messages
                  </span>
                )}
              </div>

              <div className="divide-y divide-border max-h-80 overflow-y-auto">
                {recentInquiries.length > 0 ? (
                  recentInquiries.map((item) => (
                    <Link
                      key={item.id}
                      to={`/admin/custom-trip-inquiries/${item.id}`}
                      onClick={() => setInquiryDropdownOpen(false)}
                      className="block p-3.5 transition hover:bg-light-accent/60"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-deep-navy truncate max-w-[170px]">
                          {item.customer?.name || "Anonymous Traveller"}
                        </span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          item.status === 'new' 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}>
                          {item.status}
                        </span>
                      </div>
                      
                      <p className="text-xs text-text-secondary truncate">
                        {item.base_package?.title ? `Pkg: ${item.base_package.title}` : "✨ Plan from scratch"}
                      </p>
                      
                      <div className="mt-1.5 flex items-center gap-1 text-[10px] text-slate-400">
                        <FiClock className="h-3 w-3" />
                        <span>{new Date(item.created_at).toLocaleDateString()}</span>
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="p-4 text-center text-xs text-text-secondary">No inquiries received yet.</div>
                )}
              </div>

              {/* See All Inquiries Redirection Link */}
              <Link
                to="/admin/custom-trip-inquiries"
                onClick={() => setInquiryDropdownOpen(false)}
                className="flex items-center justify-center gap-2 border-t border-border bg-slate-50 px-4 py-2.5 text-xs font-bold text-brand-blue hover:bg-light-accent transition-colors text-center"
              >
                <span>See All Inquiries</span>
                <FiArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>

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
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-border bg-surface py-2 shadow-lg animate-in fade-in slide-in-from-top-2 z-50">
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