import { useState } from "react";
import { FiLock, FiSave, FiEye, FiEyeOff, FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { ENDPOINTS } from "../../api/endpoints";

export default function ChangePassword() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    current_password: "",
    new_password: "",
    new_password_confirmation: "",
  });

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (formData.new_password !== formData.new_password_confirmation) {
      setMessage({ type: "error", text: "New password and confirmation do not match." });
      return;
    }

    if (formData.new_password.length < 8) {
      setMessage({ type: "error", text: "Password must be at least 8 characters long." });
      return;
    }

    try {
      setLoading(true);
      const response = await api.put(ENDPOINTS.ADMIN.PROFILE.CHANGE_PASSWORD, {
        current_password: formData.current_password,
        password: formData.new_password,
        password_confirmation: formData.new_password_confirmation,
      });

      setMessage({ type: "success", text: response.data.message || "Password changed successfully!" });
      setFormData({ current_password: "", new_password: "", new_password_confirmation: "" });
    } catch (err) {
      console.error("Failed to change password:", err);
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to update password. Check your current password.",
      });
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none pr-10";

  return (
    <div className="mx-auto max-w-xl py-12">
      <div className="mb-6 flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-100"
        >
          <FiArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Security & Password</h1>
          <p className="text-sm text-slate-500">Update your administrative credentials.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        {message.text && (
          <div
            className={`rounded-xl border p-4 text-xs font-semibold ${
              message.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Current Password */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
            Current Password *
          </label>
          <div className="relative">
            <input
              type={showCurrent ? "text" : "password"}
              name="current_password"
              required
              value={formData.current_password}
              onChange={handleChange}
              className={inputClass}
            />
            <button
              type="button"
              onClick={() => setShowCurrent(!showCurrent)}
              className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
            >
              {showCurrent ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* New Password */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
            New Password *
          </label>
          <div className="relative">
            <input
              type={showNew ? "text" : "password"}
              name="new_password"
              required
              value={formData.new_password}
              onChange={handleChange}
              className={inputClass}
            />
            <button
              type="button"
              onClick={() => setShowNew(!showNew)}
              className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
            >
              {showNew ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Confirm New Password */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
            Confirm New Password *
          </label>
          <input
            type="password"
            name="new_password_confirmation"
            required
            value={formData.new_password_confirmation}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
        >
          <FiSave className="h-4 w-4" />
          {loading ? "Updating Password..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}