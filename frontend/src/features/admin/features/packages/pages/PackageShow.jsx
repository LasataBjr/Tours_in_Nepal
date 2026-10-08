import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    FiActivity,
    FiArrowLeft,
    FiArrowRight,
    FiCalendar,
    FiCheckCircle,
    FiClock,
    FiCompass,
    FiDollarSign,
    FiEdit3,
    FiGlobe,
    FiGrid,
    FiImage,
    FiInfo,
    FiLayers,
    FiMap,
    FiMapPin,
    FiPackage,
    FiStar,
    FiTag,
    FiUsers,
    FiXCircle,
} from "react-icons/fi";

import { getPackage } from "../services/packageService";

export default function PackageShow() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [packageData, setPackageData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchPackage();
    }, [id]);

    const fetchPackage = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getPackage(id);

            console.log("PACKAGE SHOW RESPONSE:", response);

            const data =
                response?.data ||
                response?.package ||
                response;

            console.log("PACKAGE DATA:", data);
            console.log("CUSTOM FIELDS:", data?.custom_fields);

            setPackageData(data);
        } catch (err) {
            console.error("Package fetch error:", err);

            setError(
                err?.response?.data?.message ||
                    "Failed to load package details."
            );
        } finally {
            setLoading(false);
        }
    };

    /* ---------------------------------------------------------
     * HELPERS
     * --------------------------------------------------------- */

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const formatNumber = (value) => {
        if (value === null || value === undefined || value === "") {
            return "—";
        }

        return Number(value).toLocaleString();
    };

    const formatDuration = () => {
        if (!packageData) return "—";

        const days = packageData.duration_days;
        const nights = packageData.duration_nights;

        if (days && nights !== undefined) {
            return `${days} Days / ${nights} Nights`;
        }

        if (days) {
            return `${days} Days`;
        }

        return "—";
    };

    const formatStartingPrice = () => {
        if (
            packageData?.starting_price === null ||
            packageData?.starting_price === undefined
        ) {
            return "—";
        }

        return `$${Number(packageData.starting_price).toLocaleString()}`;
    };

    const formatDiscount = (offer) => {
        if (!offer) return "";

        if (offer.discount_type === "percentage") {
            return `${offer.discount_value}% OFF`;
        }

        if (
            offer.discount_type === "fixed" ||
            offer.discount_type === "amount"
        ) {
            return `$${Number(offer.discount_value).toLocaleString()} OFF`;
        }

        return `${offer.discount_value}`;
    };

    const formatCustomValue = (value) => {
        if (value === null || value === undefined || value === "") {
            return "—";
        }

        if (typeof value === "boolean") {
            return value ? "Yes" : "No";
        }

        if (Array.isArray(value)) {
            return value.join(", ");
        }

        if (typeof value === "object") {
            return Object.entries(value)
                .map(([key, item]) => `${key}: ${item}`)
                .join(", ");
        }

        return String(value);
    };

    const getCustomFieldLabel = (key) => {
        if (!key) return "Custom Field";

        return key
            .replace(/_/g, " ")
            .replace(/\b\w/g, (char) => char.toUpperCase());
    };

    const getStatusClasses = (status) => {
        switch (status) {
            case "active":
                return "bg-emerald-50 text-emerald-700 border-emerald-200";

            case "draft":
                return "bg-amber-50 text-amber-700 border-amber-200";

            case "archived":
                return "bg-slate-100 text-slate-600 border-slate-200";

            default:
                return "bg-slate-50 text-slate-600 border-slate-200";
        }
    };

    const getDifficultyClasses = (difficulty) => {
        switch (String(difficulty || "").toLowerCase()) {
            case "easy":
                return "bg-emerald-50 text-emerald-700";

            case "moderate":
                return "bg-amber-50 text-amber-700";

            case "hard":
            case "difficult":
                return "bg-red-50 text-red-700";

            default:
                return "bg-slate-100 text-slate-700";
        }
    };

    /* ---------------------------------------------------------
     * LOADING
     * --------------------------------------------------------- */

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <div className="text-sm text-slate-500">
                    Loading package details...
                </div>
            </div>
        );
    }

    /* ---------------------------------------------------------
     * ERROR
     * --------------------------------------------------------- */

    if (error) {
        return (
            <div className="space-y-4">
                <button
                    type="button"
                    onClick={() => navigate("/admin/packages")}
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    <FiArrowLeft />
                    Back to Packages
                </button>

                <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                    {error}
                </div>
            </div>
        );
    }

    if (!packageData) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                Package not found.
            </div>
        );
    }

    /* ---------------------------------------------------------
     * NORMALIZED DATA
     * --------------------------------------------------------- */

    const media = packageData.media || {};

    const coverImage =
        media.cover?.url ||
        media.cover?.media?.url ||
        media.cover?.path ||
        null;

    const gallery = Array.isArray(media.gallery)
        ? media.gallery
        : [];

    const destinations = Array.isArray(packageData.destinations)
        ? packageData.destinations
        : [];

    const itineraries = Array.isArray(packageData.itineraries)
        ? packageData.itineraries
        : [];

    const pricings = Array.isArray(packageData.pricings)
        ? packageData.pricings
        : [];

    const departures = Array.isArray(packageData.departures)
        ? packageData.departures
        : [];

    const offers = Array.isArray(packageData.offers)
        ? packageData.offers
        : [];

    /*
     * IMPORTANT:
     *
     * Laravel PackageController@show() returns:
     *
     * "custom_fields": {
     *     "best_season": "...",
     *     "max_altitude": 5364,
     *     ...
     * }
     *
     * Therefore this must be treated as an OBJECT.
     */
    const customFields =
        packageData.custom_fields &&
        typeof packageData.custom_fields === "object" &&
        !Array.isArray(packageData.custom_fields)
            ? packageData.custom_fields
            : {};

    const customFieldEntries = Object.entries(customFields);

    /* ---------------------------------------------------------
     * SECTION CARD
     * --------------------------------------------------------- */

    const SectionCard = ({
        icon: Icon,
        title,
        count,
        children,
        className = "",
    }) => (
        <section
            className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}
        >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                        <Icon size={18} />
                    </div>

                    <h2 className="text-sm font-semibold text-slate-900">
                        {title}
                    </h2>
                </div>

                {count !== undefined && (
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {count}
                    </span>
                )}
            </div>

            <div className="p-5">{children}</div>
        </section>
    );

    /* ---------------------------------------------------------
     * EMPTY SECTION
     * --------------------------------------------------------- */

    const EmptySection = ({ icon: Icon, message }) => (
        <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Icon size={18} />
            </div>

            <p className="text-sm text-slate-500">{message}</p>
        </div>
    );

    /* ---------------------------------------------------------
     * PAGE
     * --------------------------------------------------------- */

    return (
        <div className="space-y-6 pb-10">
            {/* -------------------------------------------------
             * HEADER
             * ------------------------------------------------- */}

            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-start gap-3">
                    <button
                        type="button"
                        onClick={() => navigate("/admin/packages")}
                        className="mt-1 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                    >
                        <FiArrowLeft size={17} />
                    </button>

                    <div>
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                            <h1 className="text-xl font-bold text-slate-900">
                                {packageData.title}
                            </h1>

                            <span
                                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${getStatusClasses(
                                    packageData.status
                                )}`}
                            >
                                {packageData.status}
                            </span>
                        </div>

                        <p className="text-sm text-slate-500">
                            /{packageData.slug}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() =>
                        navigate(`/admin/packages/${packageData.id}/edit`)
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-blue/90"
                >
                    <FiEdit3 size={16} />
                    Edit Package
                </button>
            </div>

            {/* -------------------------------------------------
             * HERO
             * ------------------------------------------------- */}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="grid lg:grid-cols-[1.4fr_1fr]">
                    <div className="relative min-h-[300px] bg-slate-100">
                        {coverImage ? (
                            <img
                                src={coverImage}
                                alt={
                                    media.cover?.alt_text ||
                                    packageData.title
                                }
                                className="h-full min-h-[300px] w-full object-cover"
                            />
                        ) : (
                            <div className="flex h-full min-h-[300px] items-center justify-center text-slate-400">
                                <div className="text-center">
                                    <FiImage
                                        size={36}
                                        className="mx-auto mb-2"
                                    />
                                    <p className="text-sm">
                                        No cover image
                                    </p>
                                </div>
                            </div>
                        )}

                        {packageData.featured && (
                            <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white shadow">
                                <FiStar size={13} />
                                Featured
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col justify-center p-6 lg:p-8">
                        <div className="mb-5 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-blue-600">
                            <FiPackage />
                            Tour Package
                        </div>

                        <h2 className="text-2xl font-bold text-slate-900">
                            {packageData.title}
                        </h2>

                        {packageData.short_description && (
                            <p className="mt-3 text-sm leading-6 text-slate-600">
                                {packageData.short_description}
                            </p>
                        )}

                        <div className="mt-6 grid grid-cols-2 gap-3">
                            <div className="rounded-xl bg-slate-50 p-4">
                                <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
                                    <FiClock />
                                    Duration
                                </div>

                                <p className="text-sm font-semibold text-slate-900">
                                    {formatDuration()}
                                </p>
                            </div>

                            <div className="rounded-xl bg-blue-50 p-4">
                                <div className="mb-2 flex items-center gap-2 text-xs text-blue-600">
                                    <FiDollarSign />
                                    Starting Price
                                </div>

                                <p className="text-sm font-bold text-blue-700">
                                    {formatStartingPrice()}
                                </p>
                            </div>

                            <div className="rounded-xl bg-slate-50 p-4">
                                <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
                                    <FiActivity />
                                    Difficulty
                                </div>

                                <span
                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${getDifficultyClasses(
                                        packageData.difficulty
                                    )}`}
                                >
                                    {packageData.difficulty || "—"}
                                </span>
                            </div>

                            <div className="rounded-xl bg-slate-50 p-4">
                                <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
                                    <FiUsers />
                                    Group Type
                                </div>

                                <p className="text-sm font-semibold capitalize text-slate-900">
                                    {packageData.group_type || "—"}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* -------------------------------------------------
             * BASIC INFORMATION
             * ------------------------------------------------- */}

            <SectionCard icon={FiInfo} title="Basic Information">
                <div className="grid gap-5 md:grid-cols-2">
                    <div>
                        <p className="mb-1 text-xs font-medium text-slate-400">
                            Category
                        </p>

                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                            <FiTag className="text-blue-500" />
                            {packageData.category?.name || "—"}
                        </div>
                    </div>

                    <div>
                        <p className="mb-1 text-xs font-medium text-slate-400">
                            Slug
                        </p>

                        <p className="text-sm font-medium text-slate-700">
                            {packageData.slug || "—"}
                        </p>
                    </div>

                    <div>
                        <p className="mb-1 text-xs font-medium text-slate-400">
                            Created
                        </p>

                        <div className="flex items-center gap-2 text-sm text-slate-700">
                            <FiCalendar className="text-blue-500" />
                            {formatDate(packageData.created_at)}
                        </div>
                    </div>

                    <div>
                        <p className="mb-1 text-xs font-medium text-slate-400">
                            Last Updated
                        </p>

                        <div className="flex items-center gap-2 text-sm text-slate-700">
                            <FiCalendar className="text-blue-500" />
                            {formatDate(packageData.updated_at)}
                        </div>
                    </div>
                </div>

                {packageData.description && (
                    <div className="mt-6 border-t border-slate-100 pt-5">
                        <p className="mb-2 text-xs font-medium text-slate-400">
                            Description
                        </p>

                        <div className="whitespace-pre-line text-sm leading-7 text-slate-600">
                            {packageData.description}
                        </div>
                    </div>
                )}
            </SectionCard>

            {/* -------------------------------------------------
             * DESTINATIONS
             * ------------------------------------------------- */}

            <SectionCard
                icon={FiMapPin}
                title="Destinations"
                count={destinations.length}
            >
                {destinations.length > 0 ? (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {destinations.map((destination) => (
                            <div
                                key={destination.id}
                                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
                            >
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                                    <FiMapPin size={16} />
                                </div>

                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-slate-800">
                                        {destination.name}
                                    </p>

                                    <p className="truncate text-xs text-slate-400">
                                        {destination.slug}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <EmptySection
                        icon={FiMapPin}
                        message="No destinations assigned."
                    />
                )}
            </SectionCard>

            {/* -------------------------------------------------
             * CUSTOM FIELDS
             * ------------------------------------------------- */}

            <SectionCard
                icon={FiLayers}
                title="Custom Fields"
                count={customFieldEntries.length}
            >
                {customFieldEntries.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {customFieldEntries.map(([key, value]) => (
                            <div
                                key={key}
                                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                            >
                                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                                    {getCustomFieldLabel(key)}
                                </p>

                                <p className="text-sm font-semibold leading-6 text-slate-800">
                                    {formatCustomValue(value)}
                                </p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <EmptySection
                        icon={FiLayers}
                        message="No custom fields configured."
                    />
                )}
            </SectionCard>

            {/* -------------------------------------------------
             * PRICING
             * ------------------------------------------------- */}

            <SectionCard
                icon={FiDollarSign}
                title="Pricing"
                count={pricings.length}
            >
                {pricings.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[650px] text-left">
                            <thead>
                                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-400">
                                    <th className="px-4 py-3">
                                        Min Group
                                    </th>
                                    <th className="px-4 py-3">
                                        Max Group
                                    </th>
                                    <th className="px-4 py-3">
                                        Adult
                                    </th>
                                    <th className="px-4 py-3">
                                        Child
                                    </th>
                                    <th className="px-4 py-3">
                                        Currency
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {pricings.map((pricing) => (
                                    <tr
                                        key={pricing.id}
                                        className="border-b border-slate-100 last:border-0"
                                    >
                                        <td className="px-4 py-4 text-sm text-slate-700">
                                            {pricing.min_group_size ??
                                                pricing.min_travellers ??
                                                "—"}
                                        </td>

                                        <td className="px-4 py-4 text-sm text-slate-700">
                                            {pricing.max_group_size ??
                                                pricing.max_travellers ??
                                                "—"}
                                        </td>

                                        <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                                            {pricing.price_per_person !==
                                            undefined
                                                ? `$${Number(
                                                      pricing.price_per_person
                                                  ).toLocaleString()}`
                                                : "—"}
                                        </td>

                                        <td className="px-4 py-4 text-sm text-slate-700">
                                            {pricing.child_price !==
                                            undefined
                                                ? `$${Number(
                                                      pricing.child_price
                                                  ).toLocaleString()}`
                                                : "—"}
                                        </td>

                                        <td className="px-4 py-4 text-sm uppercase text-slate-500">
                                            {pricing.currency || "USD"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptySection
                        icon={FiDollarSign}
                        message="No pricing tiers configured."
                    />
                )}
            </SectionCard>

            {/* -------------------------------------------------
             * DEPARTURES
             * ------------------------------------------------- */}

            <SectionCard
                icon={FiCalendar}
                title="Departures"
                count={departures.length}
            >
                {departures.length > 0 ? (
                    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                        {departures.map((departure) => (
                            <div
                                key={departure.id}
                                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-sm font-semibold text-slate-900">
                                            {formatDate(
                                                departure.start_date
                                            )}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {departure.end_date
                                                ? `Ends ${formatDate(
                                                      departure.end_date
                                                  )}`
                                                : "End date not specified"}
                                        </p>
                                    </div>

                                    <span
                                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${
                                            departure.status === "active"
                                                ? "bg-emerald-50 text-emerald-700"
                                                : "bg-slate-100 text-slate-600"
                                        }`}
                                    >
                                        {departure.status || "—"}
                                    </span>
                                </div>

                                <div className="mt-4 grid grid-cols-2 gap-3">
                                    <div>
                                        <p className="text-[11px] text-slate-400">
                                            Capacity
                                        </p>

                                        <p className="mt-1 text-sm font-semibold text-slate-700">
                                            {departure.capacity ??
                                                departure.max_capacity ??
                                                "—"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-[11px] text-slate-400">
                                            Available
                                        </p>

                                        <p className="mt-1 text-sm font-semibold text-slate-700">
                                            {departure.available_slots ??
                                                departure.remaining_slots ??
                                                "—"}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <EmptySection
                        icon={FiCalendar}
                        message="No departures configured."
                    />
                )}
            </SectionCard>

            {/* -------------------------------------------------
             * ITINERARY
             * ------------------------------------------------- */}

            <SectionCard
                icon={FiMap}
                title="Itinerary"
                count={itineraries.length}
            >
                {itineraries.length > 0 ? (
                    <div className="space-y-4">
                        {itineraries.map((item, index) => (
                            <div
                                key={item.id || index}
                                className="relative flex gap-4"
                            >
                                <div className="flex shrink-0 flex-col items-center">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                                        {item.day_number || index + 1}
                                    </div>

                                    {index <
                                        itineraries.length - 1 && (
                                        <div className="mt-2 h-full min-h-8 w-px bg-slate-200" />
                                    )}
                                </div>

                                <div className="flex-1 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                    <h3 className="text-sm font-semibold text-slate-900">
                                        {item.title ||
                                            item.heading ||
                                            `Day ${
                                                item.day_number ||
                                                index + 1
                                            }`}
                                    </h3>

                                    {item.location && (
                                        <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                                            <FiMapPin />
                                            {item.location}
                                        </div>
                                    )}

                                    {item.description && (
                                        <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">
                                            {item.description}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <EmptySection
                        icon={FiMap}
                        message="No itinerary configured."
                    />
                )}
            </SectionCard>

            {/* -------------------------------------------------
             * OFFERS
             * ------------------------------------------------- */}

            <SectionCard
                icon={FiTag}
                title="Offers"
                count={offers.length}
            >
                {offers.length > 0 ? (
                    <div className="grid gap-4 md:grid-cols-2">
                        {offers.map((offer) => (
                            <div
                                key={offer.id}
                                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <FiTag className="text-blue-500" />

                                            <h3 className="text-sm font-semibold text-slate-900">
                                                {offer.name}
                                            </h3>
                                        </div>

                                        {offer.code && (
                                            <p className="mt-1 text-xs font-medium text-slate-400">
                                                Code: {offer.code}
                                            </p>
                                        )}
                                    </div>

                                    {offer.status ? (
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${
                                                offer.status === "active"
                                                    ? "bg-emerald-50 text-emerald-700"
                                                    : "bg-slate-100 text-slate-600"
                                            }`}
                                        >
                                            {offer.status}
                                        </span>
                                    ) : null}
                                </div>

                                <div className="mt-4 flex items-center justify-between rounded-lg bg-blue-50 px-4 py-3">
                                    <span className="text-xs font-medium text-blue-600">
                                        Discount
                                    </span>

                                    <span className="text-sm font-bold text-blue-700">
                                        {formatDiscount(offer)}
                                    </span>
                                </div>

                                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                                    <div>
                                        <p className="text-slate-400">
                                            Starts
                                        </p>
                                        <p className="mt-1 font-medium text-slate-700">
                                            {formatDate(
                                                offer.start_date
                                            )}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-slate-400">
                                            Ends
                                        </p>
                                        <p className="mt-1 font-medium text-slate-700">
                                            {formatDate(
                                                offer.end_date
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <EmptySection
                        icon={FiTag}
                        message="No offers attached to this package."
                    />
                )}
            </SectionCard>

            {/* -------------------------------------------------
             * MEDIA GALLERY
             * ------------------------------------------------- */}

            <SectionCard
                icon={FiImage}
                title="Gallery"
                count={gallery.length}
            >
                {gallery.length > 0 ? (
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                        {gallery.map((image, index) => {
                            const imageUrl =
                                image?.url ||
                                image?.media?.url ||
                                image?.path;

                            return (
                                <div
                                    key={image?.id || index}
                                    className="group overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                                >
                                    {imageUrl ? (
                                        <img
                                            src={imageUrl}
                                            alt={
                                                image.alt_text ||
                                                `${packageData.title} gallery ${
                                                    index + 1
                                                }`
                                            }
                                            className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="flex aspect-[4/3] items-center justify-center text-slate-400">
                                            <FiImage size={24} />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <EmptySection
                        icon={FiImage}
                        message="No gallery images attached."
                    />
                )}
            </SectionCard>

            
        </div>
    );
}