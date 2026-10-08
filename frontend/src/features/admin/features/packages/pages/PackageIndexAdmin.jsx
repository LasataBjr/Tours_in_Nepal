import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FiArchive,
    FiChevronLeft,
    FiChevronRight,
    FiEdit3,
    FiEye,
    FiFilter,
    FiMapPin,
    FiPackage,
    FiPlus,
    FiSearch,
    FiStar,
} from "react-icons/fi";
import { getPackages, archivePackage, } from "../services/packageService";
import { usePageTitle } from "../../../context/PageTitleContext";

export default function PackageIndexAdmin() {
    usePageTitle("Packages", "Packages management and administration");

    const navigate = useNavigate();

    const [packages, setPackages] = useState([]);
    const [pagination, setPagination] = useState(null);

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [currentPage, setCurrentPage] = useState(1);

    /* ---------------------------------------------------------
     * FETCH PACKAGES
     * --------------------------------------------------------- */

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

            setPagination(
                response.meta ||
                    response.pagination ||
                    null
            );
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

    /* ---------------------------------------------------------
     * INITIAL / FILTER FETCH
     * --------------------------------------------------------- */

    useEffect(() => {
        fetchPackages();
    }, [currentPage, status]);

    /* ---------------------------------------------------------
     * SEARCH
     * --------------------------------------------------------- */

    const handleSearch = (event) => {
        event.preventDefault();

        setCurrentPage(1);

        fetchPackages();
    };

    /* ---------------------------------------------------------
     * STATUS FILTER
     * --------------------------------------------------------- */

    const handleStatusChange = (event) => {
        setStatus(event.target.value);
        setCurrentPage(1);
    };

    /* ---------------------------------------------------------
     * ARCHIVE
     * --------------------------------------------------------- */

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
            console.error(
                "Package archive error:",
                err
            );

            alert(
                err.response?.data?.message ||
                    "Failed to archive package."
            );
        }
    };

    /* ---------------------------------------------------------
     * LOADING
     * --------------------------------------------------------- */

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <div className="flex items-center gap-3 text-sm text-slate-500">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
                    Loading packages...
                </div>
            </div>
        );
    }

    /* ---------------------------------------------------------
     * PAGE
     * --------------------------------------------------------- */

    return (
        <div className="space-y-6">
            {/* =================================================
                HEADER
            ================================================= */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <FiPackage size={21} />
                        </div>

                        <div>
                            <h1 className="text-xl font-bold text-slate-900">
                                Packages
                            </h1>

                            <p className="mt-0.5 text-sm text-slate-500">
                                Manage your tour packages
                            </p>
                        </div>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() =>
                        navigate(
                            "/admin/packages/create"
                        )
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-blue/90"
                >
                    <FiPlus size={17} />
                    Create Package
                </button>
            </div>

            {/* =================================================
                ERROR
            ================================================= */}

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* =================================================
                SEARCH / FILTER BAR
            ================================================= */}

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center gap-2">
                    <FiFilter
                        size={15}
                        className="text-slate-400"
                    />

                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Filters
                    </span>
                </div>

                <form
                    onSubmit={handleSearch}
                    className="flex flex-col gap-3 lg:flex-row lg:items-center"
                >
                    {/* Search */}

                    <div className="relative w-full lg:w-[380px]">
                        <FiSearch
                            size={17}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(event) =>
                                setSearch(
                                    event.target.value
                                )
                            }
                            placeholder="Search by package name or slug..."
                            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {/* Status */}

                    <select
                        value={status}
                        onChange={handleStatusChange}
                        className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 sm:w-44"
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

                    {/* Results */}

                    <div className="ml-auto hidden text-xs text-slate-400 lg:block">
                        {pagination?.total ?? packages.length}{" "}
                        package
                        {(pagination?.total ??
                            packages.length) !== 1
                            ? "s"
                            : ""}
                    </div>
                </form>
            </div>

            {/* =================================================
                TABLE
            ================================================= */}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="min-w-[1050px] w-full">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50/70">
                                <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Package
                                </th>

                                <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Category
                                </th>

                                <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Destinations
                                </th>

                                <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Duration
                                </th>

                                <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Starting Price
                                </th>

                                <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Status
                                </th>

                                <th className="px-5 py-3.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {packages.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="7"
                                        className="px-6 py-16"
                                    >
                                        <div className="flex flex-col items-center justify-center text-center">
                                            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                                <FiPackage
                                                    size={21}
                                                />
                                            </div>

                                            <h3 className="text-sm font-semibold text-slate-800">
                                                No packages found
                                            </h3>

                                            <p className="mt-1 text-xs text-slate-500">
                                                Try changing your search or filters.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                packages.map((pkg) => (
                                    <tr
                                        key={pkg.id}
                                        className="group transition hover:bg-slate-50/70"
                                    >
                                        {/* PACKAGE */}

                                        <td className="px-5 py-4">
                                            <div className="min-w-[230px]">
                                                <div className="flex items-start gap-3">
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                                                        <FiPackage
                                                            size={16}
                                                        />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-2">
                                                            <p className="truncate text-sm font-semibold text-slate-900">
                                                                {
                                                                    pkg.title
                                                                }
                                                            </p>

                                                            {pkg.featured && (
                                                                <FiStar
                                                                    size={14}
                                                                    className="shrink-0 fill-amber-400 text-amber-400"
                                                                />
                                                            )}
                                                        </div>

                                                        <p className="mt-1 truncate text-xs text-slate-400">
                                                            /{pkg.slug}
                                                        </p>

                                                        {pkg.featured && (
                                                            <span className="mt-1.5 inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                                                                Featured
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        {/* CATEGORY */}

                                        <td className="px-5 py-4">
                                            <span className="text-sm text-slate-700">
                                                {pkg.category
                                                    ?.name ||
                                                    "—"}
                                            </span>
                                        </td>

                                        {/* DESTINATIONS */}

                                        <td className="px-5 py-4">
                                            <div className="flex max-w-[240px] flex-wrap gap-1.5">
                                                {pkg
                                                    .destinations
                                                    ?.length >
                                                0 ? (
                                                    pkg.destinations
                                                        .slice(
                                                            0,
                                                            3
                                                        )
                                                        .map(
                                                            (
                                                                destination
                                                            ) => (
                                                                <span
                                                                    key={
                                                                        destination.id
                                                                    }
                                                                    className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                                                                >
                                                                    <FiMapPin
                                                                        size={
                                                                            11
                                                                        }
                                                                    />

                                                                    {
                                                                        destination.name
                                                                    }
                                                                </span>
                                                            )
                                                        )
                                                ) : (
                                                    <span className="text-sm text-slate-400">
                                                        —
                                                    </span>
                                                )}

                                                {pkg
                                                    .destinations
                                                    ?.length >
                                                    3 && (
                                                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-600">
                                                        +
                                                        {pkg
                                                            .destinations
                                                            .length -
                                                            3}{" "}
                                                        more
                                                    </span>
                                                )}
                                            </div>
                                        </td>

                                        {/* DURATION */}

                                        <td className="px-5 py-4">
                                            <div>
                                                <p className="text-sm font-medium text-slate-700">
                                                    {
                                                        pkg.duration_days
                                                    }{" "}
                                                    days
                                                </p>

                                                <p className="mt-0.5 text-xs text-slate-400">
                                                    {
                                                        pkg.duration_nights
                                                    }{" "}
                                                    nights
                                                </p>
                                            </div>
                                        </td>

                                        {/* PRICE */}

                                        <td className="px-5 py-4">
                                            {pkg.starting_price !==
                                                null &&
                                            pkg.starting_price !==
                                                undefined ? (
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900">
                                                        $
                                                        {Number(
                                                            pkg.starting_price
                                                        ).toFixed(
                                                            2
                                                        )}
                                                    </p>

                                                    <p className="mt-0.5 text-[11px] text-slate-400">
                                                        per person
                                                    </p>
                                                </div>
                                            ) : (
                                                <span className="text-sm text-slate-400">
                                                    —
                                                </span>
                                            )}
                                        </td>

                                        {/* STATUS */}

                                        <td className="px-5 py-4">
                                            <StatusBadge
                                                status={
                                                    pkg.status
                                                }
                                            />
                                        </td>

                                        {/* ACTIONS */}

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-1.5">
                                                <ActionButton
                                                    title="View package"
                                                    onClick={() =>
                                                        navigate(
                                                            `/admin/packages/${pkg.id}`
                                                        )
                                                    }
                                                >
                                                    <FiEye
                                                        size={
                                                            15
                                                        }
                                                    />
                                                </ActionButton>

                                                <ActionButton
                                                    title="Edit package"
                                                    variant="blue"
                                                    onClick={() =>
                                                        navigate(
                                                            `/admin/packages/edit/${pkg.id}`
                                                        )
                                                    }
                                                >
                                                    <FiEdit3
                                                        size={
                                                            15
                                                        }
                                                    />
                                                </ActionButton>

                                                {pkg.status !==
                                                    "archived" && (
                                                    <ActionButton
                                                        title="Archive package"
                                                        variant="red"
                                                        onClick={() =>
                                                            handleArchive(
                                                                pkg.id,
                                                                pkg.title
                                                            )
                                                        }
                                                    >
                                                        <FiArchive
                                                            size={
                                                                15
                                                            }
                                                        />
                                                    </ActionButton>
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

            {/* =================================================
                PAGINATION
            ================================================= */}

            {pagination && (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-slate-500">
                        Showing page{" "}
                        <span className="font-semibold text-slate-800">
                            {pagination.current_page ||
                                currentPage}
                        </span>{" "}
                        of{" "}
                        <span className="font-semibold text-slate-800">
                            {pagination.last_page || 1}
                        </span>
                    </p>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={
                                currentPage <= 1
                            }
                            onClick={() =>
                                setCurrentPage(
                                    (page) => page - 1
                                )
                            }
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <FiChevronLeft
                                size={14}
                            />
                            Previous
                        </button>

                        <div className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-brand-blue px-3 text-xs font-semibold text-white">
                            {currentPage}
                        </div>

                        <button
                            type="button"
                            disabled={
                                currentPage >=
                                (pagination.last_page ||
                                    1)
                            }
                            onClick={() =>
                                setCurrentPage(
                                    (page) => page + 1
                                )
                            }
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                            <FiChevronRight
                                size={14}
                            />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

/* =============================================================
   STATUS BADGE
============================================================= */

function StatusBadge({ status }) {
    const styles = {
        active: "bg-emerald-50 text-emerald-700 border-emerald-100",
        draft: "bg-amber-50 text-amber-700 border-amber-100",
        archived:
            "bg-slate-100 text-slate-500 border-slate-200",
    };

    return (
        <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${
                styles[status] ||
                "bg-slate-100 text-slate-600 border-slate-200"
            }`}
        >
            {status
                ? status.charAt(0).toUpperCase() +
                  status.slice(1)
                : "Unknown"}
        </span>
    );
}

/* =============================================================
   ACTION BUTTON
============================================================= */

function ActionButton({
    children,
    onClick,
    title,
    variant = "default",
}) {
    const variants = {
        default:
            "border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800",

        blue:
            "border-blue-100 text-blue-600 hover:bg-blue-50",

        red:
            "border-red-100 text-red-500 hover:bg-red-50",
    };

    return (
        <button
            type="button"
            title={title}
            onClick={onClick}
            className={`flex h-8 w-8 items-center justify-center rounded-lg border bg-white transition ${variants[variant]}`}
        >
            {children}
        </button>
    );
}
