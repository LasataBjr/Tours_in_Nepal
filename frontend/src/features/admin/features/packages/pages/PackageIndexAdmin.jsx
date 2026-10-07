import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    getPackages,
    archivePackage,
} from "../services/packageService";

import { usePageTitle } from "../../../context/PageTitleContext";

export default function PackageIndexAdmin() {
    usePageTitle("Packages", "Manage your tour packages");

    const navigate = useNavigate();
    const [packages, setPackages] = useState([]);
    const [pagination, setPagination] = useState(null);

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [currentPage, setCurrentPage] = useState(1);

    const fetchPackages = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getPackages({
                search: search || undefined,
                status: status || undefined,
                page: currentPage,
                per_page: 10,
                sort: "created_at",
                direction: "desc",
            });

            setPackages(response.data || []);

            setPagination(response.meta || response.pagination || null);
        } catch (err) {
            console.error("Package fetch error:", err);

            setError(
                err.response?.data?.message ||
                    "Failed to load packages."
            );
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        fetchPackages();
    }, [currentPage, status]);


    const handleSearch = (event) => {
        event.preventDefault();

        setCurrentPage(1);
        fetchPackages();
    };

    const handleStatusChange = (event) => {
        setStatus(event.target.value);
        setCurrentPage(1);
    };

    const handleArchive = async (id, title) => {
        const confirmed = window.confirm(
            `Are you sure you want to archive "${title}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            await archivePackage(id);

            await fetchPackages();
        } catch (err) {
            console.error("Package archive error:", err);

            alert(
                err.response?.data?.message ||
                    "Failed to archive package."
            );
        }
    };

    if (loading) {
        return (
            <div className="p-6">
                <p className="text-gray-600">
                    Loading packages...
                </p>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">

            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Packages
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Manage your tour packages.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => navigate("/admin/packages/create")}
                    className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                >
                    + Create Package
                </button>

            </div>

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}


            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">

                <form
                    onSubmit={handleSearch}
                    className="flex flex-col gap-3 md:flex-row"
                >

                    {/* Search */}
                    <div className="flex-1">
                        <input
                            type="text"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search packages..."
                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {/* Status */}
                    <div>
                        <select
                            value={status}
                            onChange={handleStatusChange}
                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 md:w-44"
                        >
                            <option value="">
                                All Status
                            </option>

                            <option value="active">
                                Active
                            </option>

                            <option value="draft">
                                Draft
                            </option>

                            <option value="archived">
                                Archived
                            </option>
                        </select>
                    </div>

                    {/* Search Button */}
                    <button
                        type="submit"
                        className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
                    >
                        Search
                    </button>

                </form>

            </div>

            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                <div className="overflow-x-auto">

                    <table className="min-w-full divide-y divide-gray-200">

                        <thead className="bg-gray-50">

                            <tr>

                                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Package
                                </th>

                                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Category
                                </th>

                                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Destinations
                                </th>

                                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Duration
                                </th>

                                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Starting Price
                                </th>

                                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Status
                                </th>

                                <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Actions
                                </th>

                            </tr>

                        </thead>

                        <tbody className="divide-y divide-gray-200">

                            {packages.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="7"
                                        className="px-6 py-10 text-center text-sm text-gray-500"
                                    >
                                        No packages found.
                                    </td>
                                </tr>
                            ) : (
                                packages.map((pkg) => (
                                    <tr
                                        key={pkg.id}
                                        className="hover:bg-gray-50"
                                    >

                                        {/* Package */}
                                        <td className="px-6 py-4">

                                            <div>
                                                <div className="font-medium text-gray-900">
                                                    {pkg.title}
                                                </div>

                                                <div className="mt-1 text-xs text-gray-500">
                                                    /{pkg.slug}
                                                </div>

                                                {pkg.featured && (
                                                    <span className="mt-2 inline-flex rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-700">
                                                        Featured
                                                    </span>
                                                )}
                                            </div>

                                        </td>

                                        {/* Category */}
                                        <td className="px-6 py-4 text-sm text-gray-700">

                                            {pkg.category?.name || "—"}

                                        </td>

                                        {/* Destinations */}
                                        <td className="px-6 py-4">

                                            <div className="flex max-w-xs flex-wrap gap-1">

                                                {pkg.destinations?.length > 0 ? (
                                                    pkg.destinations.map(
                                                        (destination) => (
                                                            <span
                                                                key={
                                                                    destination.id
                                                                }
                                                                className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700"
                                                            >
                                                                {
                                                                    destination.name
                                                                }
                                                            </span>
                                                        )
                                                    )
                                                ) : (
                                                    <span className="text-sm text-gray-400">
                                                        —
                                                    </span>
                                                )}

                                            </div>

                                        </td>

                                        {/* Duration */}
                                        <td className="px-6 py-4 text-sm text-gray-700">

                                            {pkg.duration_days} days /{" "}
                                            {pkg.duration_nights} nights

                                        </td>

                                        {/* Price */}
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">

                                            {pkg.starting_price !== null &&
                                            pkg.starting_price !==
                                                undefined
                                                ? `$${Number(
                                                      pkg.starting_price
                                                  ).toFixed(2)}`
                                                : "—"}

                                        </td>

                                        {/* Status */}
                                        <td className="px-6 py-4">

                                            <StatusBadge
                                                status={pkg.status}
                                            />

                                        </td>

                                        {/* Actions */}
                                        <td className="px-6 py-4 text-right">

                                            <div className="flex justify-end gap-2">

                                                <button
                                                    type="button"
                                                    onClick={() => navigate(`/admin/packages/${pkg.id}`) }
                                                    className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                                >
                                                    View
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => navigate(`/admin/packages/edit/${pkg.id}`) }
                                                    className="rounded-md border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50"
                                                >
                                                    Edit
                                                </button>

                                                {pkg.status !== "archived" && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleArchive(
                                                                pkg.id,
                                                                pkg.title
                                                            )
                                                        }
                                                        className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                                                    >
                                                        Archive
                                                    </button>
                                                )}

                                            </div>

                                        </td>

                                    </tr>
                                ))
                            )}

                        </tbody>

                    </table>

                </div>

            </div>

            {pagination && (
                <div className="flex items-center justify-between">

                    <p className="text-sm text-gray-500">
                        Page{" "}
                        <span className="font-medium text-gray-900">
                            {pagination.current_page || currentPage}
                        </span>
                        {" "}of{" "}
                        <span className="font-medium text-gray-900">
                            {pagination.last_page || 1}
                        </span>
                    </p>

                    <div className="flex gap-2">

                        <button
                            type="button"
                            disabled={currentPage <= 1}
                            onClick={() =>
                                setCurrentPage((page) => page - 1)
                            }
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Previous
                        </button>

                        <button
                            type="button"
                            disabled={
                                currentPage >=
                                (pagination.last_page || 1)
                            }
                            onClick={() =>
                                setCurrentPage((page) => page + 1)
                            }
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Next
                        </button>

                    </div>

                </div>
            )}

        </div>
    );
}


function StatusBadge({ status }) {
    const styles = {
        active: "bg-green-100 text-green-700",
        draft: "bg-yellow-100 text-yellow-700",
        archived: "bg-gray-100 text-gray-600",
    };

    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                styles[status] || "bg-gray-100 text-gray-600"
            }`}
        >
            {status
                ? status.charAt(0).toUpperCase() +
                  status.slice(1)
                : "Unknown"}
        </span>
    );
}