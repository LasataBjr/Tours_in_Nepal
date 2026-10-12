import { useState, useEffect } from "react";
import { FiStar, FiUser, FiGlobe, FiCalendar, FiUpload, FiX } from "react-icons/fi";
import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

export default function TestimonialForm({ initialData = {}, onSubmit, loading }) {
    const [packages, setPackages] = useState([]);
    const [avatarFile, setAvatarFile] = useState(null); // Holds the actual file from PC
    const [avatarPreview, setAvatarPreview] = useState(initialData.author_avatar || "");

    const [formData, setFormData] = useState({
        package_id: initialData.package_id || "",
        author_name: initialData.author_name || "",
        author_country: initialData.author_country || "",
        rating: initialData.rating || 5,
        content: initialData.content || "",
        travel_date: initialData.travel_date || "",
        is_featured: initialData.is_featured ?? false,
        status: initialData.status ?? true,
    });

    useEffect(() => {
        if (initialData && Object.keys(initialData).length > 0) {
            setFormData({
                package_id: initialData.package_id || "",
                author_name: initialData.author_name || "",
                author_country: initialData.author_country || "",
                rating: initialData.rating || 5,
                content: initialData.content || "",
                travel_date: initialData.travel_date || "",
                is_featured: initialData.is_featured ?? false,
                status: initialData.status ?? true,
            });
            setAvatarPreview(initialData.author_avatar || "");
        }
    }, [initialData]);

    useEffect(() => {
        const endpoint = ENDPOINTS?.ADMIN?.ADMIN_PACKAGES || "/v1/admin/packages";
        api.get(endpoint)
            .then((res) => {
                const responseData = res.data?.data ?? res.data;
                const list = Array.isArray(responseData)
                    ? responseData
                    : Array.isArray(responseData?.data)
                    ? responseData.data
                    : [];
                setPackages(list);
            })
            .catch((err) => console.error("Failed to load packages", err));
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    // Handle selecting an image file from PC gallery
    const handleAvatarChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setAvatarFile(file);
        setAvatarPreview(URL.createObjectURL(file)); // Show local preview instantly
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Build FormData to send file + text data to Laravel backend
        const data = new FormData();
        data.append("author_name", formData.author_name);
        data.append("author_country", formData.author_country);
        data.append("rating", formData.rating);
        data.append("content", formData.content);
        data.append("travel_date", formData.travel_date || "");
        data.append("is_featured", formData.is_featured ? 1 : 0);
        data.append("status", formData.status ? 1 : 0);

        if (formData.package_id) {
            data.append("package_id", formData.package_id);
        }

        // Attach the raw image file if selected from PC
        if (avatarFile) {
            data.append("author_avatar", avatarFile);
        }

        onSubmit(data);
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
                                        {pkg.title || pkg.name || pkg.package_name || `Package #${pkg.id}`}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Author Avatar PC File Picker */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Author Avatar Image
                            </label>
                            {avatarPreview ? (
                                <div className="relative h-24 w-24 overflow-hidden rounded-xl border border-slate-200">
                                    <img
                                        src={avatarPreview}
                                        alt="Avatar preview"
                                        className="h-full w-full object-cover"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setAvatarFile(null);
                                            setAvatarPreview("");
                                        }}
                                        className="absolute top-1 right-1 rounded-full bg-slate-900/80 p-1 text-white hover:bg-slate-900"
                                    >
                                        <FiX className="h-3 w-3" />
                                    </button>
                                </div>
                            ) : (
                                <label className="flex h-24 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 transition hover:bg-slate-100">
                                    <FiUpload className="h-5 w-5 text-slate-400" />
                                    <span className="mt-1 text-xs text-slate-500">
                                        Choose from PC
                                    </span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleAvatarChange}
                                        className="hidden"
                                    />
                                </label>
                            )}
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