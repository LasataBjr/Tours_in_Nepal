import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiStar } from "react-icons/fi";
import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";
import { usePageTitle } from "../../../context/PageTitleContext";

export default function TestimonialIndex() {
    usePageTitle("Testimonials", "Manage customer reviews and feedback");

    const [testimonials, setTestimonials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const fetchTestimonials = () => {
        setLoading(true);
        api.get(`${ENDPOINTS.ADMIN.TESTIMONIALS || "/admin/testimonials"}`, {
            params: { search },
        })
            .then((res) => {
                const items = res.data.data || [];
                setTestimonials(Array.isArray(items) ? items : []);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error fetching testimonials", err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchTestimonials();
    }, [search]);

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this testimonial?")) return;
        try {
            await api.delete(`${ENDPOINTS.ADMIN.TESTIMONIALS || "/admin/testimonials"}/${id}`);
            fetchTestimonials();
        } catch (err) {
            alert("Failed to delete testimonial.");
        }
    };

    return (
        <div className="space-y-6">
            {/* Top Bar */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 max-w-sm">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                    <input
                        type="text"
                        placeholder="Search reviews by author or content..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2 text-xs text-slate-800 shadow-xs focus:border-emerald-500 focus:outline-none"
                    />
                </div>
                <Link
                    to="/admin/testimonials/create"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-500 transition"
                >
                    <FiPlus className="h-4 w-4" />
                    <span>Add Testimonial</span>
                </Link>
            </div>

            {/* Table */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                <th className="px-6 py-3">Author</th>
                                <th className="px-6 py-3">Rating</th>
                                <th className="px-6 py-3">Review</th>
                                <th className="px-6 py-3">Package</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-8 text-center text-slate-400">
                                        Loading testimonials...
                                    </td>
                                </tr>
                            ) : testimonials.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-8 text-center text-slate-400 italic">
                                        No testimonials found.
                                    </td>
                                </tr>
                            ) : (
                                testimonials.map((item) => (
                                    <tr key={item.id} className="hover:bg-slate-50/50 transition">
                                        <td className="px-6 py-4">
                                            <div className="font-semibold text-slate-900">{item.author_name}</div>
                                            <div className="text-[11px] text-slate-400">{item.author_country || "Global"}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-1 text-amber-500">
                                                {Array.from({ length: item.rating }).map((_, i) => (
                                                    <FiStar key={i} className="h-3.5 w-3.5 fill-current" />
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 max-w-xs truncate text-slate-600">
                                            {item.content}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-slate-500 font-medium">
                                                {item.package?.title || item.package?.name || "General"}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                                    item.status
                                                        ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                                                        : "bg-slate-100 text-slate-500 border border-slate-200"
                                                }`}
                                            >
                                                {item.status ? "Published" : "Draft"}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link
                                                    to={`/admin/testimonials/edit/${item.id}`}
                                                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 transition"
                                                    title="Edit"
                                                >
                                                    <FiEdit2 className="h-3.5 w-3.5" />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(item.id)}
                                                    className="rounded-lg border border-red-100 p-1.5 text-red-600 hover:bg-red-50 transition"
                                                    title="Delete"
                                                >
                                                    <FiTrash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}