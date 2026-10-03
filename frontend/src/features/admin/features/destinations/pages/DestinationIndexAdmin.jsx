import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    FiPlus,
    FiEdit2,
    FiTrash2,
    FiSearch,
    FiMapPin,
    FiEye,
} from "react-icons/fi";

import {
    getAdminDestinations,
    deleteAdminDestination,
} from "../services/destinationServices";
import { usePageTitle } from "../../../context/PageTitleContext";

export default function DestinationIndexAdmin() {
    usePageTitle('Destinations', 'Manage all regions and destinations ');
    const [destinations, setDestinations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [status, setStatus] = useState("all");
    const [sortBy, setSortBy] = useState("created_at");
    const [order, setOrder] = useState("desc");

    const [page, setPage] = useState(1);
    const [meta, setMeta] = useState({
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: 0,
    });

    useEffect(() => {
        fetchDestinations();
    }, [page, searchTerm, status, sortBy, order]);

    const fetchDestinations = async () => {
        try {
            setLoading(true);
            setError("");

            const params = {
                page,
                per_page: 10,
                sort_by: sortBy,
                order,
            };

            if (searchTerm.trim()) {
                params.search = searchTerm.trim();
            }

            if (status !== "all") {
                params.status = status;
            }

            const response = await getAdminDestinations(params);

            setDestinations(
                Array.isArray(response.data) ? response.data : []
            );

            setMeta(response.meta || {
                current_page: 1,
                last_page: 1,
                per_page: 10,
                total: 0,
            });
        } catch (err) {
            console.error("Failed to fetch destinations:", err);
            setError(
                err.response?.data?.message ||
                "Failed to load destinations. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (destination) => {
        const confirmed = window.confirm(
            `Deactivate "${destination.name}"? It will be hidden from the public website.`
        );

        if (!confirmed) return;

        try {
            await deleteAdminDestination(destination.id);

            // Refresh so the list and pagination reflect the new status.
            await fetchDestinations();
        } catch (err) {
            console.error("Failed to deactivate destination:", err);
            alert(
                err.response?.data?.message ||
                "Failed to deactivate destination."
            );
        }
    };

    const handleFilterChange = (setter, value) => {
        setter(value);
        setPage(1);
    };

    return (
        <div className="space-y-6 p-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-deep-navy">
                        Destination Management
                    </h1>
                    <p className="text-sm text-text-secondary">
                        Manage the regions and destinations featured on
                        Tours in Nepal.
                    </p>
                </div>

                <Link
                    to="/admin/destinations/create"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-blue/90"
                >
                    <FiPlus className="h-5 w-5" />
                    Add Destination
                </Link>
            </div>

            {/* Search and filters */}
            <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
                <div className="relative w-full max-w-md">
                    <FiSearch className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
                    <input
                        type="text"
                        placeholder="Search by name or slug..."
                        value={searchTerm}
                        onChange={(e) =>
                            handleFilterChange(
                                setSearchTerm,
                                e.target.value
                            )
                        }
                        className="w-full rounded-xl border border-border bg-background py-2 pl-10 pr-4 text-sm text-deep-navy focus:border-brand-blue focus:outline-none focus:ring-1 focus:ring-brand-blue"
                    />
                </div>

                <div className="flex flex-wrap gap-3">
                    <select
                        value={status}
                        onChange={(e) =>
                            handleFilterChange(
                                setStatus,
                                e.target.value
                            )
                        }
                        className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-deep-navy"
                    >
                        <option value="all">All statuses</option>
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </select>

                    <select
                        value={sortBy}
                        onChange={(e) =>
                            handleFilterChange(
                                setSortBy,
                                e.target.value
                            )
                        }
                        className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-deep-navy"
                    >
                        <option value="created_at">Date created</option>
                        <option value="name">Name</option>
                        <option value="country">Country</option>
                        <option value="status">Status</option>
                    </select>

                    <select
                        value={order}
                        onChange={(e) =>
                            handleFilterChange(
                                setOrder,
                                e.target.value
                            )
                        }
                        className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-deep-navy"
                    >
                        <option value="desc">Descending</option>
                        <option value="asc">Ascending</option>
                    </select>
                </div>
            </div>

            {/* Summary */}
            <div className="text-sm text-text-secondary">
                Total destinations:{" "}
                <span className="font-semibold text-deep-navy">
                    {meta.total}
                </span>
            </div>

            {/* Error */}
            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                    {error}
                    <button
                        type="button"
                        onClick={fetchDestinations}
                        className="ml-3 font-semibold underline"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Table */}
            <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
                {loading ? (
                    <div className="flex items-center justify-center py-16 text-text-secondary">
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-blue border-t-transparent" />
                        <span className="ml-3 text-sm font-medium">
                            Loading destinations...
                        </span>
                    </div>
                ) : destinations.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="mb-3 rounded-full bg-light-accent p-4 text-brand-blue">
                            <FiMapPin className="h-8 w-8" />
                        </div>
                        <h3 className="text-base font-semibold text-deep-navy">
                            No destinations found
                        </h3>
                        <p className="mt-1 max-w-sm text-sm text-text-secondary">
                            Try changing your search or filters, or add
                            your first destination.
                        </p>
                        <Link
                            to="/admin/destinations/create"
                            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-light-accent px-4 py-2 text-sm font-semibold text-brand-blue"
                        >
                            <FiPlus className="h-4 w-4" />
                            Add Destination
                        </Link>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-border bg-background/50 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                                    <th className="px-6 py-3">Destination</th>
                                    <th className="px-6 py-3">Country</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3">Created</th>
                                    <th className="px-6 py-3 text-right">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-border text-sm text-deep-navy">
                                {destinations.map((destination) => (
                                    <tr
                                        key={destination.id}
                                        className="transition hover:bg-background/40"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="font-medium">
                                                {destination.name}
                                            </div>
                                            <div className="mt-1 text-xs text-text-secondary">
                                                {destination.slug}
                                            </div>
                                        </td>

                                        <td className="px-6 py-4 text-text-secondary">
                                            {destination.country || "—"}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                                                    destination.status
                                                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                                        : "border-slate-200 bg-slate-100 text-slate-600"
                                                }`}
                                            >
                                                {destination.status
                                                    ? "Active"
                                                    : "Inactive"}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 text-xs text-text-secondary">
                                            {destination.created_at
                                                ? new Date(
                                                    destination.created_at
                                                ).toLocaleDateString()
                                                : "—"}
                                        </td>

                                        <td className="space-x-2 px-6 py-4 text-right">
                                            <Link
                                                to={`/admin/destinations/${destination.id}`}
                                                aria-label="View destination"
                                                className="inline-flex items-center justify-center rounded-lg border border-border p-2 text-text-secondary transition hover:bg-light-accent hover:text-brand-blue"
                                            >
                                                <FiEye className="h-4 w-4" />
                                            </Link>

                                            <Link
                                                to={`/admin/destinations/edit/${destination.id}`}
                                                aria-label="Edit destination"
                                                className="inline-flex items-center justify-center rounded-lg border border-border p-2 text-text-secondary transition hover:bg-light-accent hover:text-brand-blue"
                                            >
                                                <FiEdit2 className="h-4 w-4" />
                                            </Link>

                                            {destination.status && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(destination)
                                                    }
                                                    aria-label="Deactivate destination"
                                                    className="inline-flex items-center justify-center rounded-lg border border-border p-2 text-text-secondary transition hover:bg-red-50 hover:text-red-600"
                                                >
                                                    <FiTrash2 className="h-4 w-4" />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Pagination */}
            {!loading && meta.last_page > 1 && (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-text-secondary">
                        Page {meta.current_page} of {meta.last_page}
                    </p>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            disabled={page <= 1}
                            onClick={() => setPage((current) => current - 1)}
                            className="rounded-lg border border-border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <button
                            type="button"
                            disabled={page >= meta.last_page}
                            onClick={() => setPage((current) => current + 1)}
                            className="rounded-lg border border-border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}