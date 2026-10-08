import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdminAuth } from "../../features/admin/context/AdminAuthContext";
import faviconLogo from "../../assets/images/favicon-48x48.png";

function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M2 6l10 7 10-7" strokeLinejoin="round" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 018 0v4" strokeLinecap="round" />
    </svg>
  );
}

function EyeIcon({ open }) {
  return open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" strokeLinecap="round" />
      <path d="M9.5 5.3A10.4 10.4 0 0112 5c6.5 0 10 7 10 7a15.6 15.6 0 01-3.2 4.1M6.6 6.6C4 8.3 2 12 2 12a15.6 15.6 0 004.6 5.4A10.4 10.4 0 0012 19c1 0 2-.15 2.9-.43" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAdminAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login({ email, password });
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left animated brand panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-primary-btn p-12 lg:flex">
        {/* Animated Background Gradients & Floating Glows */}
        <div className="absolute inset-0 bg-gradient-to-tr from-blue-900 via-indigo-900 to-emerald-800 opacity-95 animate-pulse duration-1000" />
        
        {/* Decorative Floating Circles */}
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl animate-bounce duration-1000" />
        <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-blue-400/20 blur-3xl" />

        {/* Content Header with Enhanced Favicon Contrast */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 p-1.5 backdrop-blur-md border border-white/20 shadow-lg">
            <img src={faviconLogo} alt="Tours in Nepal" className="h-full w-full object-contain" />
          </div>
          <span className="text-lg font-semibold tracking-wide text-white">Tours in Nepal</span>
        </div>

        {/* Main Banner Text with Fade-in Animation */}
        <div className="relative z-10 transition-all duration-700 transform translate-y-0">
          <p className="mb-3 text-3xl font-extrabold leading-snug text-white tracking-tight drop-shadow-md">
            Manage every tour, destination and booking from one place.
          </p>
          <p className="text-sm font-medium text-white/80 tracking-wide">
            Admin Portal — Sworna Travels and Tours Pvt. Ltd.
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex w-full items-center justify-center bg-page-bg px-4 py-12 lg:w-1/2">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <div className="mb-4 flex items-center justify-center gap-2">
              <img src={faviconLogo} alt="" className="h-8 w-8" />
              <span className="text-base font-semibold text-deep-navy">Tours in Nepal</span>
            </div>
          </div>

          <div className="mb-8 text-center lg:text-left">
            <h1 className="text-2xl font-bold text-deep-navy">Sign In</h1>
            <p className="mt-1 text-sm text-text-secondary">Enter your credentials to access the dashboard</p>
          </div>

          {error && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Email address</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">
                  <MailIcon />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface py-2.5 pl-10 pr-3 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
                  placeholder="admin@toursinnepal.com"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Password</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">
                  <LockIcon />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface py-2.5 pl-10 pr-10 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary transition hover:text-deep-navy"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <EyeIcon open={showPassword} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center rounded-lg bg-primary-btn px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-btn-hover disabled:opacity-50"
            >
              {submitting ? "Signing in..." : "Sign in to dashboard"}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-text-secondary lg:text-left">
            Admin access only. Contact your system administrator if you need credentials.
          </p>
        </div>
      </div>
    </div>
  );
}