import { useState, useEffect } from "react";
import { FiStar, FiUser, FiGlobe, FiCalendar, FiCheck } from "react-icons/fi";
import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

export default function TestimonialForm({ initialData = {}, onSubmit, loading }) {
    const [packages, setPackages] = useState([]);
    const [formData, setFormData] = useState({
        package_id: initialData.package_id || "",
        author_name: initialData.author_name || "",
        author_country: initialData.author_country || "",
        author_avatar: initialData.author_avatar || "",
        rating: initialData.rating || 5,
        content: initialData.content || "",
        travel_date: initialData.travel_date || "",
        is_featured: initialData.is_featured ?? false,
        status: initialData.status ?? true,
    });

    // Update formData when initialData changes (for edit mode)
    useEffect(() => {
        if (initialData && Object.keys(initialData).length > 0) {
            setFormData({
                package_id: initialData.package_id || "",
                author_name: initialData.author_name || "",
                author_country: initialData.author_country || "",
                author_avatar: initialData.author_avatar || "",
                rating: initialData.rating || 5,
                content: initialData.content || "",
                travel_date: initialData.travel_date || "",
                is_featured: initialData.is_featured ?? false,
                status: initialData.status ?? true,
            });
        }
    }, [initialData]);

    // Fetch tour packages for dropdown association
    useEffect(() => {
        api.get(ENDPOINTS.ADMIN.PACKAGES || "/admin/packages")
            .then((res) => setPackages(res.data.data || res.data))
            .catch((err) => console.error("Failed to load packages", err));
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Main Review Info */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                            Review Details
                        </h2>

                        {/* Author Name */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Author Name *
                            </label>
                            <input
                                type="text"
                                name="author_name"
                                required
                                value={formData.author_name}
                                onChange={handleChange}
                                placeholder="e.g. Sarah Jenkins"
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                            />
                        </div>

                        {/* Country & Travel Date */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Author Country
                                </label>
                                <input
                                    type="text"
                                    name="author_country"
                                    value={formData.author_country}
                                    onChange={handleChange}
                                    placeholder="e.g. United Kingdom"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Travel Date
                                </label>
                                <input
                                    type="date"
                                    name="travel_date"
                                    value={formData.travel_date}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                                />
                            </div>
                        </div>

                        {/* Content */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Testimonial Content *
                            </label>
                            <textarea
                                name="content"
                                required
                                rows={5}
                                value={formData.content}
                                onChange={handleChange}
                                placeholder="Write the customer's review or feedback here..."
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Sidebar Configuration */}
                <div className="space-y-6">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                            Settings & Rating
                        </h2>

                        {/* Rating Selection */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Rating (1-5 Stars)
                            </label>
                            <select
                                name="rating"
                                value={formData.rating}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                            >
                                <option value="5">⭐⭐⭐⭐⭐ (5 Stars)</option>
                                <option value="4">⭐⭐⭐⭐ (4 Stars)</option>
                                <option value="3">⭐⭐⭐ (3 Stars)</option>
                                <option value="2">⭐⭐ (2 Stars)</option>
                                <option value="1">⭐ (1 Star)</option>
                            </select>
                        </div>

                        {/* Tour Package Association */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Related Tour Package
                            </label>
                            <select
                                name="package_id"
                                value={formData.package_id}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                            >
                                <option value="">-- General Review (No Package) --</option>
                                {packages.map((pkg) => (
                                    <option key={pkg.id} value={pkg.id}>
                                        {pkg.title || pkg.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Avatar Image URL */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Author Avatar URL
                            </label>
                            <input
                                type="url"
                                name="author_avatar"
                                value={formData.author_avatar}
                                onChange={handleChange}
                                placeholder="https://images.unsplash.com/..."
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                            />
                        </div>

                        {/* Toggles */}
                        <div className="space-y-3 pt-2 border-t border-slate-100">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="is_featured"
                                    checked={formData.is_featured}
                                    onChange={handleChange}
                                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                />
                                <span className="text-xs font-semibold text-slate-700">
                                    Feature on Homepage / Featured List
                                </span>
                            </label>

                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="status"
                                    checked={formData.status}
                                    onChange={handleChange}
                                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                />
                                <span className="text-xs font-semibold text-slate-700">
                                    Active / Published
                                </span>
                            </label>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-center text-xs font-bold text-white shadow-sm hover:bg-emerald-500 transition disabled:opacity-50"
                        >
                            {loading ? "Saving..." : "Save Testimonial"}
                        </button>
                    </div>
                </div>
            </div>
        </form>
    );
}