import { useEffect, useState } from "react";
import { FiPlus, FiRefreshCw, FiSearch } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import CategoryTable from "../components/CategoryTable";
import categoryService from "../services/categoryService";
import { usePageTitle } from "../../../context/PageTitleContext";

export default function CategoryIndexAdmin() {
    usePageTitle("Categories", "Manage tour package categories");
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState(null);

    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: 0,
    });

    const fetchCategories = async (page = 1, isRefresh = false) => {
        try {
            setError("");

            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const response = await categoryService.getCategories({
                search: search || undefined,
                status: status || undefined,
                page,
                per_page: 10,
                sort_by: "created_at",
                order: "desc",
            });

            setCategories(response.data || []);
            setPagination(
                response.meta || {
                    current_page: 1,
                    last_page: 1,
                    per_page: 10,
                    total: 0,
                }
            );
        } catch (err) {
            console.error("Category fetch error:", err);

            setError(
                err?.response?.data?.message ||
                    "Unable to load categories."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        const timeout = setTimeout(() => {
            fetchCategories(1);
        }, 300);

        return () => clearTimeout(timeout);
    }, [search, status]);

    const handleDeactivate = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to deactivate this category?"
        );

        if (!confirmed) return;

        try {
            setActionLoading(id);

            await categoryService.deactivateCategory(id);

            await fetchCategories(pagination.current_page, true);
        } catch (err) {
            console.error("Category deactivate error:", err);

            window.alert(
                err?.response?.data?.message ||
                    "Unable to deactivate category."
            );
        } finally {
            setActionLoading(null);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Categories
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage tour package categories.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => navigate("/admin/categories/create")}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-blue/90"
                >
                    <FiPlus size={17} />
                    Add Category
                </button>
            </div>

            {/* Filters */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-3 lg:flex-row">
                    <div className="relative flex-1">
                        <FiSearch
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by category name or slug..."
                            className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    >
                        <option value="">All Statuses</option>
                        <option value="1">Active</option>
                        <option value="0">Inactive</option>
                    </select>

                    <button
                        type="button"
                        onClick={() =>
                            fetchCategories(
                                pagination.current_page,
                                true
                            )
                        }
                        disabled={refreshing}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                        <FiRefreshCw
                            size={16}
                            className={refreshing ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Table */}
            {loading ? (
                 <div className="flex min-h-[400px] items-center justify-center">
                <div className="flex items-center gap-3 text-sm text-slate-500">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
                    Loading categories...
                </div>
            </div>
            ) : (
                <CategoryTable
                    categories={categories}
                    onView={(id) =>
                        navigate(`/admin/categories/${id}`)
                    }
                    onEdit={(id) =>
                        navigate(`/admin/categories/${id}/edit`)
                    }
                    onDeactivate={handleDeactivate}
                    actionLoading={actionLoading}
                />
            )}

            {/* Pagination */}
            {!loading && pagination.last_page > 1 && (
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                    <p className="text-sm text-slate-500">
                        Showing page {pagination.current_page} of{" "}
                        {pagination.last_page}
                    </p>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            disabled={pagination.current_page === 1}
                            onClick={() =>
                                fetchCategories(
                                    pagination.current_page - 1
                                )
                            }
                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Previous
                        </button>

                        <button
                            type="button"
                            disabled={
                                pagination.current_page ===
                                pagination.last_page
                            }
                            onClick={() =>
                                fetchCategories(
                                    pagination.current_page + 1
                                )
                            }
                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}