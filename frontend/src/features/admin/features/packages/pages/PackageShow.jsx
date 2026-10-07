import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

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

    async function fetchPackage() {
        try {
            setLoading(true);
            setError("");

            const response = await getPackage(id);

            setPackageData(
                response.data ||
                    response.package ||
                    response
            );
        } catch (err) {
            console.error("Fetch package error:", err);

            setError(
                err.response?.data?.message ||
                    "Failed to load package."
            );
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return (
            <div className="min-h-[400px] flex items-center justify-center">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>

                    <p className="text-gray-500">
                        Loading package...
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6">
                <div className="bg-red-50 border border-red-200 rounded-xl p-6">
                    <div className="flex items-start gap-3">
                        <FiXCircle
                            className="text-red-500 mt-0.5"
                            size={22}
                        />

                        <div>
                            <h2 className="font-semibold text-red-800">
                                Failed to load package
                            </h2>

                            <p className="text-sm text-red-600 mt-1">
                                {error}
                            </p>

                            <button
                                onClick={() => navigate(-1)}
                                className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-white border border-red-200 text-red-700 rounded-lg hover:bg-red-50 transition"
                            >
                                <FiArrowLeft size={16} />
                                Go Back
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!packageData) {
        return (
            <div className="p-6">
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-10 text-center">
                    <FiPackage
                        size={40}
                        className="mx-auto text-gray-400 mb-3"
                    />

                    <h2 className="text-lg font-semibold text-gray-700">
                        Package not found
                    </h2>

                    <button
                        onClick={() => navigate(-1)}
                        className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                        <FiArrowLeft size={16} />
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    const media = packageData.media || {};

    const coverImage =
        media.cover?.media?.url ||
        media.cover?.url ||
        media.cover?.media?.path ||
        null;

    const gallery = media.gallery || [];

    const pricings = packageData.pricings || [];
    const departures = packageData.departures || [];
    const itineraries = packageData.itineraries || [];
    const destinations = packageData.destinations || [];
    const offers = packageData.offers || [];

    const customFieldValues =
        packageData.custom_field_values ||
        packageData.customFieldValues ||
        [];

    const startingPrice =
        packageData.starting_price ??
        packageData.startingPrice ??
        getStartingPrice(pricings);

    return (
        <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
            {/* =====================================================
                HEADER
            ====================================================== */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-start gap-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-10 h-10 flex items-center justify-center bg-white border border-gray-200 rounded-lg text-gray-600 hover:text-blue-600 hover:border-blue-300 transition shadow-sm"
                    >
                        <FiArrowLeft size={19} />
                    </button>

                    <div>
                        <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                            <FiPackage size={15} />

                            <span>Packages</span>

                            <FiArrowRight size={13} />

                            <span>Package Details</span>
                        </div>

                        <h1 className="text-2xl font-bold text-gray-900">
                            {packageData.title}
                        </h1>

                        <p className="text-sm text-gray-500 mt-1">
                            {packageData.slug}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <Link
                        to={`/admin/packages/${packageData.id}/edit`}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm"
                    >
                        <FiEdit3 size={17} />
                        Edit Package
                    </Link>
                </div>
            </div>

            {/* =====================================================
                COVER HERO
            ====================================================== */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                <div className="relative h-[280px] md:h-[360px] bg-gray-100">
                    {coverImage ? (
                        <img
                            src={coverImage}
                            alt={
                                packageData.title ||
                                "Package cover"
                            }
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                            <FiImage size={48} />

                            <p className="mt-3 text-sm">
                                No cover image
                            </p>
                        </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>

                    <div className="absolute left-6 right-6 bottom-6 text-white">
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                            <StatusBadge
                                active={packageData.status}
                            />

                            {packageData.featured && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-yellow-400 text-yellow-950">
                                    <FiStar size={13} />
                                    Featured
                                </span>
                            )}

                            {packageData.difficulty && (
                                <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-sm">
                                    {formatText(
                                        packageData.difficulty
                                    )}
                                </span>
                            )}
                        </div>

                        <h2 className="text-2xl md:text-3xl font-bold">
                            {packageData.title}
                        </h2>

                        {packageData.short_description && (
                            <p className="mt-2 max-w-3xl text-sm md:text-base text-white/90">
                                {packageData.short_description}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* =====================================================
                QUICK STATS
            ====================================================== */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    icon={FiClock}
                    label="Duration"
                    value={getDuration(packageData)}
                    color="blue"
                />

                <StatCard
                    icon={FiDollarSign}
                    label="Starting Price"
                    value={
                        startingPrice !== null &&
                        startingPrice !== undefined
                            ? `$${formatNumber(
                                  startingPrice
                              )}`
                            : "N/A"
                    }
                    color="green"
                />

                <StatCard
                    icon={FiMapPin}
                    label="Destinations"
                    value={destinations.length}
                    color="purple"
                />

                <StatCard
                    icon={FiUsers}
                    label="Departures"
                    value={departures.length}
                    color="orange"
                />
            </div>

            {/* =====================================================
                PACKAGE INFORMATION
            ====================================================== */}
            <SectionCard
                icon={FiInfo}
                title="Package Information"
            >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    <InfoItem
                        icon={FiPackage}
                        label="Package ID"
                        value={packageData.id}
                    />

                    <InfoItem
                        icon={FiTag}
                        label="Slug"
                        value={packageData.slug}
                    />

                    <InfoItem
                        icon={FiGrid}
                        label="Category"
                        value={
                            packageData.category?.name ||
                            "No category"
                        }
                    />

                    <InfoItem
                        icon={FiClock}
                        label="Duration"
                        value={getDuration(packageData)}
                    />

                    <InfoItem
                        icon={FiActivity}
                        label="Difficulty"
                        value={
                            packageData.difficulty
                                ? formatText(
                                      packageData.difficulty
                                  )
                                : "Not specified"
                        }
                    />

                    <InfoItem
                        icon={FiUsers}
                        label="Group Type"
                        value={
                            packageData.group_type
                                ? formatText(
                                      packageData.group_type
                                  )
                                : "Not specified"
                        }
                    />

                    <InfoItem
                        icon={FiCalendar}
                        label="Created"
                        value={formatDate(
                            packageData.created_at
                        )}
                    />

                    <InfoItem
                        icon={FiCalendar}
                        label="Last Updated"
                        value={formatDate(
                            packageData.updated_at
                        )}
                    />

                    <InfoItem
                        icon={packageData.status
                            ? FiCheckCircle
                            : FiXCircle}
                        label="Status"
                        value={
                            packageData.status
                                ? "Active"
                                : "Inactive"
                        }
                    />
                </div>
            </SectionCard>

            {/* =====================================================
                DESCRIPTION
            ====================================================== */}
            {(packageData.short_description ||
                packageData.description) && (
                <SectionCard
                    icon={FiInfo}
                    title="Description"
                >
                    {packageData.short_description && (
                        <div className="mb-6">
                            <h3 className="text-sm font-semibold text-gray-700 mb-2">
                                Short Description
                            </h3>

                            <p className="text-gray-600 leading-7">
                                {packageData.short_description}
                            </p>
                        </div>
                    )}

                    {packageData.description && (
                        <div>
                            <h3 className="text-sm font-semibold text-gray-700 mb-2">
                                Full Description
                            </h3>

                            <div
                                className="prose prose-sm max-w-none text-gray-600 leading-7"
                                dangerouslySetInnerHTML={{
                                    __html:
                                        packageData.description,
                                }}
                            />
                        </div>
                    )}
                </SectionCard>
            )}

            {/* =====================================================
                DESTINATIONS
            ====================================================== */}
            <SectionCard
                icon={FiMap}
                title="Destinations"
                count={destinations.length}
            >
                {destinations.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {destinations.map(
                            (destination) => (
                                <div
                                    key={
                                        destination.id
                                    }
                                    className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl bg-gray-50"
                                >
                                    <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                                        <FiMapPin
                                            size={19}
                                        />
                                    </div>

                                    <div>
                                        <h3 className="font-semibold text-gray-800">
                                            {
                                                destination.name
                                            }
                                        </h3>

                                        <p className="text-xs text-gray-500 mt-1">
                                            {
                                                destination.slug
                                            }

                                            {destination.country &&
                                                ` • ${destination.country}`}
                                        </p>
                                    </div>
                                </div>
                            )
                        )}
                    </div>
                ) : (
                    <EmptySection
                        icon={FiMap}
                        message="No destinations assigned."
                    />
                )}
            </SectionCard>

            {/* =====================================================
                MEDIA GALLERY
            ====================================================== */}
            <SectionCard
                icon={FiImage}
                title="Media Gallery"
                count={gallery.length}
            >
                {gallery.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {gallery.map(
                            (attachment, index) => {
                                const imageUrl =
                                    attachment?.media
                                        ?.url ||
                                    attachment?.url ||
                                    attachment?.media
                                        ?.path;

                                return (
                                    <div
                                        key={
                                            attachment.id ||
                                            index
                                        }
                                        className="group relative aspect-video rounded-xl overflow-hidden bg-gray-100 border border-gray-200"
                                    >
                                        {imageUrl ? (
                                            <img
                                                src={
                                                    imageUrl
                                                }
                                                alt={
                                                    attachment
                                                        ?.media
                                                        ?.alt_text ||
                                                    packageData.title
                                                }
                                                className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                                                <FiImage
                                                    size={
                                                        32
                                                    }
                                                />
                                            </div>
                                        )}

                                        <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/70 to-transparent">
                                            <p className="text-xs text-white truncate">
                                                {attachment
                                                    ?.media
                                                    ?.file_name ||
                                                    `Image ${
                                                        index +
                                                        1
                                                    }`}
                                            </p>
                                        </div>
                                    </div>
                                );
                            }
                        )}
                    </div>
                ) : (
                    <EmptySection
                        icon={FiImage}
                        message="No gallery images."
                    />
                )}
            </SectionCard>

            {/* =====================================================
                PRICING
            ====================================================== */}
            <SectionCard
                icon={FiDollarSign}
                title="Pricing"
                count={pricings.length}
            >
                {pricings.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[700px]">
                            <thead>
                                <tr className="border-b border-gray-200">
                                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                        Group Size
                                    </th>

                                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                        Adult Price
                                    </th>

                                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                        Child Price
                                    </th>

                                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                        Currency
                                    </th>

                                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                        Status
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {pricings.map(
                                    (pricing) => (
                                        <tr
                                            key={
                                                pricing.id
                                            }
                                            className="border-b border-gray-100 last:border-0"
                                        >
                                            <td className="px-4 py-4 font-medium text-gray-800">
                                                {getGroupSize(
                                                    pricing
                                                )}
                                            </td>

                                            <td className="px-4 py-4">
                                                <span className="font-semibold text-gray-900">
                                                    $
                                                    {formatNumber(
                                                        pricing.price_per_person ??
                                                            pricing.adult_price ??
                                                            0
                                                    )}
                                                </span>
                                            </td>

                                            <td className="px-4 py-4 text-gray-600">
                                                {pricing.child_price !==
                                                null &&
                                                pricing.child_price !==
                                                    undefined
                                                    ? `$${formatNumber(
                                                          pricing.child_price
                                                      )}`
                                                    : "—"}
                                            </td>

                                            <td className="px-4 py-4">
                                                <span className="inline-flex items-center gap-1 text-sm text-gray-600">
                                                    <FiGlobe
                                                        size={
                                                            14
                                                        }
                                                    />
                                                    {pricing.currency ||
                                                        "USD"}
                                                </span>
                                            </td>

                                            <td className="px-4 py-4">
                                                <StatusBadge
                                                    active={
                                                        pricing.status ??
                                                        true
                                                    }
                                                />
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptySection
                        icon={FiDollarSign}
                        message="No pricing information available."
                    />
                )}
            </SectionCard>

            {/* =====================================================
                DEPARTURES
            ====================================================== */}
            <SectionCard
                icon={FiCalendar}
                title="Departures"
                count={departures.length}
            >
                {departures.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[750px]">
                            <thead>
                                <tr className="border-b border-gray-200">
                                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                        Start Date
                                    </th>

                                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                        End Date
                                    </th>

                                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                        Capacity
                                    </th>

                                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                        Booked
                                    </th>

                                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                        Available
                                    </th>

                                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                        Status
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {departures.map(
                                    (departure) => {
                                        const capacity =
                                            Number(
                                                departure.capacity ??
                                                    0
                                            );

                                        const booked =
                                            Number(
                                                departure.booked_count ??
                                                    departure.booked ??
                                                    0
                                            );

                                        const available =
                                            departure.available_seats ??
                                            Math.max(
                                                capacity -
                                                    booked,
                                                0
                                            );

                                        return (
                                            <tr
                                                key={
                                                    departure.id
                                                }
                                                className="border-b border-gray-100 last:border-0"
                                            >
                                                <td className="px-4 py-4 font-medium text-gray-800">
                                                    {formatDate(
                                                        departure.start_date
                                                    )}
                                                </td>

                                                <td className="px-4 py-4 text-gray-600">
                                                    {departure.end_date
                                                        ? formatDate(
                                                              departure.end_date
                                                          )
                                                        : "—"}
                                                </td>

                                                <td className="px-4 py-4">
                                                    {
                                                        capacity
                                                    }
                                                </td>

                                                <td className="px-4 py-4">
                                                    {
                                                        booked
                                                    }
                                                </td>

                                                <td className="px-4 py-4">
                                                    <span className="font-semibold text-green-600">
                                                        {
                                                            available
                                                        }
                                                    </span>
                                                </td>

                                                <td className="px-4 py-4">
                                                    <DepartureStatus
                                                        status={
                                                            departure.status
                                                        }
                                                    />
                                                </td>
                                            </tr>
                                        );
                                    }
                                )}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptySection
                        icon={FiCalendar}
                        message="No departures scheduled."
                    />
                )}
            </SectionCard>

            {/* =====================================================
                ITINERARY
            ====================================================== */}
            <SectionCard
                icon={FiMap}
                title="Itinerary"
                count={itineraries.length}
            >
                {itineraries.length > 0 ? (
                    <div className="space-y-4">
                        {itineraries.map(
                            (item, index) => (
                                <div
                                    key={
                                        item.id ||
                                        index
                                    }
                                    className="relative flex gap-4"
                                >
                                    <div className="flex flex-col items-center">
                                        <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                                            {item.day_number ||
                                                index +
                                                    1}
                                        </div>

                                        {index !==
                                            itineraries.length -
                                                1 && (
                                            <div className="w-px flex-1 bg-blue-200 mt-2"></div>
                                        )}
                                    </div>

                                    <div className="flex-1 pb-5">
                                        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2">
                                                <div>
                                                    <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide">
                                                        Day{" "}
                                                        {item.day_number ||
                                                            index +
                                                                1}
                                                    </p>

                                                    <h3 className="text-base font-semibold text-gray-800 mt-1">
                                                        {item.title ||
                                                            item.name ||
                                                            "Itinerary Day"}
                                                    </h3>
                                                </div>

                                                {item.location && (
                                                    <span className="inline-flex items-center gap-1.5 text-sm text-gray-500">
                                                        <FiMapPin
                                                            size={
                                                                14
                                                            }
                                                        />
                                                        {
                                                            item.location
                                                        }
                                                    </span>
                                                )}
                                            </div>

                                            {item.description && (
                                                <p className="text-sm text-gray-600 mt-3 leading-6">
                                                    {
                                                        item.description
                                                    }
                                                </p>
                                            )}

                                            <div className="flex flex-wrap gap-4 mt-3 text-xs text-gray-500">
                                                {item.meals && (
                                                    <span>
                                                        <strong>
                                                            Meals:
                                                        </strong>{" "}
                                                        {
                                                            item.meals
                                                        }
                                                    </span>
                                                )}

                                                {item.accommodation && (
                                                    <span>
                                                        <strong>
                                                            Accommodation:
                                                        </strong>{" "}
                                                        {
                                                            item.accommodation
                                                        }
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        )}
                    </div>
                ) : (
                    <EmptySection
                        icon={FiMap}
                        message="No itinerary available."
                    />
                )}
            </SectionCard>

            {/* =====================================================
                OFFERS
            ====================================================== */}
            <SectionCard
                icon={FiTag}
                title="Offers"
                count={offers.length}
            >
                {offers.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {offers.map((offer) => (
                            <div
                                key={offer.id}
                                className="border border-gray-200 rounded-xl p-4 bg-white"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <div className="w-9 h-9 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                                                <FiTag
                                                    size={
                                                        17
                                                    }
                                                />
                                            </div>

                                            <div>
                                                <h3 className="font-semibold text-gray-800">
                                                    {
                                                        offer.name
                                                    }
                                                </h3>

                                                {offer.code && (
                                                    <p className="text-xs text-gray-500 mt-0.5">
                                                        Code:{" "}
                                                        {
                                                            offer.code
                                                        }
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <StatusBadge
                                        active={
                                            offer.status
                                        }
                                    />
                                </div>

                                <div className="mt-4 p-3 rounded-lg bg-orange-50">
                                    <p className="text-sm text-orange-800 font-semibold">
                                        {formatDiscount(
                                            offer
                                        )}
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-3 mt-4 text-xs text-gray-500">
                                    <div>
                                        <span className="block font-medium text-gray-700">
                                            Start
                                        </span>

                                        <span>
                                            {formatDate(
                                                offer.start_date
                                            )}
                                        </span>
                                    </div>

                                    <div>
                                        <span className="block font-medium text-gray-700">
                                            End
                                        </span>

                                        <span>
                                            {formatDate(
                                                offer.end_date
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <EmptySection
                        icon={FiTag}
                        message="No offers assigned to this package."
                    />
                )}
            </SectionCard>

            {/* =====================================================
                CUSTOM FIELDS
            ====================================================== */}
            <SectionCard
                icon={FiLayers}
                title="Custom Fields"
                count={customFieldValues.length}
            >
                {customFieldValues.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {customFieldValues.map(
                            (field, index) => {
                                const definition =
                                    field.definition ||
                                    {};

                                const value =
                                    field.value ??
                                    field.field_value ??
                                    "";

                                return (
                                    <div
                                        key={
                                            field.id ||
                                            index
                                        }
                                        className="border border-gray-200 rounded-xl p-4 bg-gray-50"
                                    >
                                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                                            {definition.label ||
                                                definition.name ||
                                                definition.key ||
                                                `Field ${
                                                    index +
                                                    1
                                                }`}
                                        </p>

                                        <p className="text-sm text-gray-800 mt-2 whitespace-pre-wrap">
                                            {formatCustomValue(
                                                value
                                            )}
                                        </p>
                                    </div>
                                );
                            }
                        )}
                    </div>
                ) : (
                    <EmptySection
                        icon={FiLayers}
                        message="No custom fields configured."
                    />
                )}
            </SectionCard>

            {/* =====================================================
                SYSTEM INFORMATION
            ====================================================== */}
            <SectionCard
                icon={FiGrid}
                title="System Information"
            >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <SystemInfo
                        label="Package ID"
                        value={packageData.id}
                    />

                    <SystemInfo
                        label="Slug"
                        value={packageData.slug}
                    />

                    <SystemInfo
                        label="Created At"
                        value={formatDateTime(
                            packageData.created_at
                        )}
                    />

                    <SystemInfo
                        label="Updated At"
                        value={formatDateTime(
                            packageData.updated_at
                        )}
                    />
                </div>
            </SectionCard>

            {/* =====================================================
                BOTTOM ACTIONS
            ====================================================== */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <button
                    onClick={() => navigate(-1)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                    <FiArrowLeft size={17} />
                    Back to Packages
                </button>

                <Link
                    to={`/admin/packages/${packageData.id}/edit`}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                    <FiEdit3 size={17} />
                    Edit Package
                </Link>
            </div>
        </div>
    );
}

/* =========================================================
   SECTION CARD
========================================================= */

function SectionCard({
    icon: Icon,
    title,
    count,
    children,
}) {
    return (
        <section className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Icon size={18} />
                    </div>

                    <h2 className="font-semibold text-gray-900">
                        {title}
                    </h2>
                </div>

                {count !== undefined && (
                    <span className="min-w-7 h-7 px-2 rounded-full bg-gray-100 text-gray-600 text-xs font-semibold flex items-center justify-center">
                        {count}
                    </span>
                )}
            </div>

            <div className="p-5">
                {children}
            </div>
        </section>
    );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
    icon: Icon,
    label,
    value,
    color = "blue",
}) {
    const colors = {
        blue: {
            bg: "bg-blue-50",
            icon: "text-blue-600",
        },
        green: {
            bg: "bg-green-50",
            icon: "text-green-600",
        },
        purple: {
            bg: "bg-purple-50",
            icon: "text-purple-600",
        },
        orange: {
            bg: "bg-orange-50",
            icon: "text-orange-600",
        },
    };

    const selected =
        colors[color] || colors.blue;

    return (
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3">
                <div
                    className={`w-11 h-11 rounded-xl ${selected.bg} ${selected.icon} flex items-center justify-center`}
                >
                    <Icon size={20} />
                </div>

                <div>
                    <p className="text-xs font-medium text-gray-500">
                        {label}
                    </p>

                    <p className="text-lg font-bold text-gray-900 mt-0.5">
                        {value}
                    </p>
                </div>
            </div>
        </div>
    );
}

/* =========================================================
   INFO ITEM
========================================================= */

function InfoItem({
    icon: Icon,
    label,
    value,
}) {
    return (
        <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-gray-100 text-gray-600 flex items-center justify-center shrink-0">
                <Icon size={17} />
            </div>

            <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">
                    {label}
                </p>

                <p className="text-sm font-medium text-gray-800 mt-1 break-words">
                    {value || "—"}
                </p>
            </div>
        </div>
    );
}

/* =========================================================
   STATUS BADGE
========================================================= */

function StatusBadge({ active }) {
    const isActive =
        active === true ||
        active === 1 ||
        active === "1" ||
        active === "active";

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                isActive
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
            }`}
        >
            {isActive ? (
                <FiCheckCircle size={13} />
            ) : (
                <FiXCircle size={13} />
            )}

            {isActive ? "Active" : "Inactive"}
        </span>
    );
}

/* =========================================================
   DEPARTURE STATUS
========================================================= */

function DepartureStatus({ status }) {
    const normalized = String(
        status || ""
    ).toLowerCase();

    let className =
        "bg-gray-100 text-gray-600";

    if (
        normalized === "open" ||
        normalized === "active" ||
        normalized === "available"
    ) {
        className =
            "bg-green-100 text-green-700";
    }

    if (
        normalized === "full" ||
        normalized === "closed"
    ) {
        className =
            "bg-red-100 text-red-700";
    }

    if (
        normalized === "completed" ||
        normalized === "complete"
    ) {
        className =
            "bg-blue-100 text-blue-700";
    }

    return (
        <span
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${className}`}
        >
            {formatText(status || "Unknown")}
        </span>
    );
}

/* =========================================================
   EMPTY SECTION
========================================================= */

function EmptySection({
    icon: Icon,
    message,
}) {
    return (
        <div className="py-10 text-center">
            <div className="w-12 h-12 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
                <Icon size={22} />
            </div>

            <p className="text-sm text-gray-500 mt-3">
                {message}
            </p>
        </div>
    );
}

/* =========================================================
   SYSTEM INFO
========================================================= */

function SystemInfo({ label, value }) {
    return (
        <div className="flex items-center justify-between gap-4 px-4 py-3 rounded-lg bg-gray-50 border border-gray-100">
            <span className="text-sm text-gray-500">
                {label}
            </span>

            <span className="text-sm font-medium text-gray-800 text-right break-all">
                {value || "—"}
            </span>
        </div>
    );
}

/* =========================================================
   HELPERS
========================================================= */

function getDuration(packageData) {
    const days = packageData.duration_days;
    const nights = packageData.duration_nights;

    if (days && nights !== undefined && nights !== null) {
        return `${days} Days / ${nights} Nights`;
    }

    if (days) {
        return `${days} Days`;
    }

    if (nights) {
        return `${nights} Nights`;
    }

    return "Not specified";
}

function getStartingPrice(pricings) {
    if (!pricings?.length) {
        return null;
    }

    const prices = pricings
        .map((pricing) =>
            Number(
                pricing.price_per_person ??
                    pricing.adult_price
            )
        )
        .filter((price) => !Number.isNaN(price));

    if (!prices.length) {
        return null;
    }

    return Math.min(...prices);
}

function getGroupSize(pricing) {
    if (
        pricing.min_people !== undefined &&
        pricing.max_people !== undefined
    ) {
        if (
            pricing.min_people ===
            pricing.max_people
        ) {
            return pricing.min_people;
        }

        return `${pricing.min_people}-${pricing.max_people}`;
    }

    if (pricing.group_size !== undefined) {
        return pricing.group_size;
    }

    if (pricing.min_group_size !== undefined) {
        return pricing.min_group_size;
    }

    return "—";
}

function formatNumber(value) {
    const number = Number(value);

    if (Number.isNaN(number)) {
        return value;
    }

    return number.toLocaleString("en-US", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    });
}

function formatDate(date) {
    if (!date) {
        return "—";
    }

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
        return date;
    }

    return parsed.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

function formatDateTime(date) {
    if (!date) {
        return "—";
    }

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
        return date;
    }

    return parsed.toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
}

function formatText(value) {
    if (!value) {
        return "—";
    }

    return String(value)
        .replace(/_/g, " ")
        .replace(/\b\w/g, (letter) =>
            letter.toUpperCase()
        );
}

function formatDiscount(offer) {
    const value = Number(
        offer.discount_value
    );

    if (Number.isNaN(value)) {
        return "Discount available";
    }

    if (
        offer.discount_type === "percentage" ||
        offer.discount_type === "percent"
    ) {
        return `${value}% OFF`;
    }

    return `$${formatNumber(value)} OFF`;
}

function formatCustomValue(value) {
    if (value === null || value === undefined) {
        return "—";
    }

    if (typeof value === "object") {
        return JSON.stringify(value, null, 2);
    }

    return String(value);
}