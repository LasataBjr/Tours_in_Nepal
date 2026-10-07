import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

import { createPackage } from "../services/packageService";
import { createPackagePricing } from "../services/packagePricingService";
import { createPackageDeparture } from "../services/packageDepartureService";
import { createPackageItinerary } from "../services/packageItineraryService";

import { usePageTitle } from "../../../context/PageTitleContext";

import PackageForm from "../components/PackageForm";
import PackageMediaManager from "../components/PackageMediaManager";
import PackageCustomFields from "../components/PackageCustomFields";
import PackagePricingBuilder from "../components/PackagePricingBuilder";
import PackageDepartureBuilder from "../components/PackageDepartureBuilder";
import PackageItineraryBuilder from "../components/PackageItineraryBuilder";
import PackageOfferSelector from "../components/PackageOfferSelector";

export default function PackageCreate() {
    usePageTitle(
        "Create Package",
        "Create a new tour package"
    );

    const navigate = useNavigate();

    // --------------------------------------------------
    // Basic package information
    // --------------------------------------------------

    const [formData, setFormData] = useState({
        category_id: "",
        title: "",
        slug: "",
        short_description: "",
        description: "",
        duration_days: "",
        duration_nights: "",
        difficulty: "Moderate",
        group_type: "Small Group",
        featured: false,
        status: "active",
        destination_ids: [],
    });

    const [categories, setCategories] = useState([]);
    const [destinations, setDestinations] = useState([]);

    // --------------------------------------------------
    // Media
    // --------------------------------------------------

    const [featuredMediaId, setFeaturedMediaId] =
        useState(null);

    const [galleryMediaIds, setGalleryMediaIds] =
        useState([]);

    // --------------------------------------------------
    // Custom fields
    // --------------------------------------------------

    const [customFieldValues, setCustomFieldValues] =
        useState({});

    const [customFieldErrors, setCustomFieldErrors] =
        useState({});

    // --------------------------------------------------
    // Pricing
    // --------------------------------------------------

    const [pricingTiers, setPricingTiers] =
        useState([]);

    const [pricingErrors, setPricingErrors] =
        useState({});

    // --------------------------------------------------
    // Departures
    // --------------------------------------------------

    const [departures, setDepartures] =
        useState([]);

    const [departureErrors, setDepartureErrors] =
        useState({});

    // --------------------------------------------------
    // Itineraries
    // --------------------------------------------------

    const [itineraries, setItineraries] =
        useState([]);

    const [itineraryErrors, setItineraryErrors] =
        useState({});

    // --------------------------------------------------
    // Offers
    // --------------------------------------------------

    const [selectedOfferIds, setSelectedOfferIds] =
        useState([]);

    const [offerErrors, setOfferErrors] =
        useState({});

    // --------------------------------------------------
    // Page state
    // --------------------------------------------------

    const [loading, setLoading] =
        useState(true);

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] =
        useState("");

    const [errors, setErrors] =
        useState({});

    // --------------------------------------------------
    // Load categories and destinations
    // --------------------------------------------------

    useEffect(() => {
        const loadOptions = async () => {
            try {
                setLoading(true);
                setError("");

                const [
                    categoriesResponse,
                    destinationsResponse,
                ] = await Promise.all([
                    api.get(
                        ENDPOINTS.ADMIN.CATEGORIES.INDEX
                    ),
                    api.get(
                        ENDPOINTS.ADMIN.DESTINATIONS.INDEX
                    ),
                ]);

                setCategories(
                    categoriesResponse.data.data ||
                        categoriesResponse.data ||
                        []
                );

                setDestinations(
                    destinationsResponse.data.data ||
                        destinationsResponse.data ||
                        []
                );
            } catch (err) {
                console.error(
                    "Package create options error:",
                    err
                );

                setError(
                    err.response?.data?.message ||
                        "Failed to load categories and destinations."
                );
            } finally {
                setLoading(false);
            }
        };

        loadOptions();
    }, []);

    // --------------------------------------------------
    // Validate basic package information
    // --------------------------------------------------

    function validateForm() {
        const newErrors = {};

        if (!formData.category_id) {
            newErrors.category_id =
                "Please select a category.";
        }

        if (!formData.title.trim()) {
            newErrors.title =
                "Package title is required.";
        }

        if (!formData.slug.trim()) {
            newErrors.slug =
                "Package slug is required.";
        }

        if (!formData.short_description.trim()) {
            newErrors.short_description =
                "Short description is required.";
        }

        if (!formData.description.trim()) {
            newErrors.description =
                "Package description is required.";
        }

        if (!formData.duration_days) {
            newErrors.duration_days =
                "Duration in days is required.";
        }

        if (
            formData.duration_nights === "" ||
            formData.duration_nights === null
        ) {
            newErrors.duration_nights =
                "Duration in nights is required.";
        }

        if (!formData.difficulty) {
            newErrors.difficulty =
                "Please select a difficulty.";
        }

        if (!formData.group_type) {
            newErrors.group_type =
                "Please select a group type.";
        }

        if (!formData.status) {
            newErrors.status =
                "Please select a status.";
        }

        if (
            !Array.isArray(formData.destination_ids) ||
            formData.destination_ids.length === 0
        ) {
            newErrors.destination_ids =
                "Please select at least one destination.";
        }

        setErrors(newErrors);

        return (
            Object.keys(newErrors).length === 0
        );
    }

    // --------------------------------------------------
    // Validate pricing
    // --------------------------------------------------

    function validatePricing() {
        const newErrors = {};

        pricingTiers.forEach((tier, index) => {
            if (!tier.min_travellers) {
                newErrors[`pricing_${index}_min`] =
                    "Minimum travellers is required.";
            }

            if (
                tier.max_travellers !== "" &&
                tier.max_travellers !== null &&
                Number(tier.max_travellers) <
                    Number(tier.min_travellers)
            ) {
                newErrors[`pricing_${index}_max`] =
                    "Maximum travellers must be greater than or equal to minimum travellers.";
            }

            if (
                tier.price_per_person === "" ||
                tier.price_per_person === null
            ) {
                newErrors[`pricing_${index}_price`] =
                    "Price per person is required.";
            }

            if (!tier.currency) {
                newErrors[`pricing_${index}_currency`] =
                    "Currency is required.";
            }
        });

        // Check overlapping pricing ranges
        ["adult", "child"].forEach(
            (travellerType) => {
                const relevantTiers = pricingTiers
                    .map((tier, index) => ({
                        ...tier,
                        originalIndex: index,
                    }))
                    .filter(
                        (tier) =>
                            tier.traveller_type ===
                            travellerType
                    );

                for (
                    let i = 0;
                    i < relevantTiers.length;
                    i++
                ) {
                    for (
                        let j = i + 1;
                        j < relevantTiers.length;
                        j++
                    ) {
                        const first =
                            relevantTiers[i];

                        const second =
                            relevantTiers[j];

                        const firstMin = Number(
                            first.min_travellers
                        );

                        const firstMax =
                            first.max_travellers ===
                                "" ||
                            first.max_travellers ===
                                null
                                ? Infinity
                                : Number(
                                      first.max_travellers
                                  );

                        const secondMin = Number(
                            second.min_travellers
                        );

                        const secondMax =
                            second.max_travellers ===
                                "" ||
                            second.max_travellers ===
                                null
                                ? Infinity
                                : Number(
                                      second.max_travellers
                                  );

                        const overlaps =
                            firstMin <= secondMax &&
                            secondMin <= firstMax;

                        if (overlaps) {
                            newErrors.general =
                                `Pricing ranges overlap for ${travellerType} travellers.`;
                        }
                    }
                }
            }
        );

        setPricingErrors(newErrors);

        return (
            Object.keys(newErrors).length === 0
        );
    }

    // --------------------------------------------------
    // Date helper
    // --------------------------------------------------

    function getTodayDate() {
        const today = new Date();

        const year =
            today.getFullYear();

        const month = String(
            today.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            today.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // --------------------------------------------------
    // Validate departures
    // --------------------------------------------------

    function validateDepartures() {
        const newErrors = {};

        const today = getTodayDate();

        departures.forEach(
            (departure, index) => {
                if (!departure.start_date) {
                    newErrors[
                        `departure_${index}_start_date`
                    ] =
                        "Start date is required.";
                } else if (
                    departure.start_date < today
                ) {
                    newErrors[
                        `departure_${index}_start_date`
                    ] =
                        "Start date cannot be in the past.";
                }

                if (!departure.end_date) {
                    newErrors[
                        `departure_${index}_end_date`
                    ] =
                        "End date is required.";
                } else if (
                    departure.start_date &&
                    departure.end_date <=
                        departure.start_date
                ) {
                    newErrors[
                        `departure_${index}_end_date`
                    ] =
                        "End date must be after the start date.";
                }

                if (
                    !departure.max_travellers ||
                    Number(
                        departure.max_travellers
                    ) < 1
                ) {
                    newErrors[
                        `departure_${index}_max_travellers`
                    ] =
                        "Maximum travellers must be at least 1.";
                }

                const allowedStatuses = [
                    "scheduled",
                    "confirmed",
                    "completed",
                    "cancelled",
                ];

                if (
                    !allowedStatuses.includes(
                        departure.status
                    )
                ) {
                    newErrors[
                        `departure_${index}_status`
                    ] =
                        "Please select a valid departure status.";
                }
            }
        );

        // Prevent duplicate start dates
        const startDates = {};

        departures.forEach(
            (departure, index) => {
                if (!departure.start_date) {
                    return;
                }

                if (
                    startDates[
                        departure.start_date
                    ] !== undefined
                ) {
                    const previousIndex =
                        startDates[
                            departure.start_date
                        ];

                    newErrors[
                        `departure_${index}_start_date`
                    ] =
                        "This start date is already used by another departure.";

                    newErrors[
                        `departure_${previousIndex}_start_date`
                    ] =
                        "This start date is already used by another departure.";
                } else {
                    startDates[
                        departure.start_date
                    ] = index;
                }
            }
        );

        setDepartureErrors(newErrors);

        return (
            Object.keys(newErrors).length === 0
        );
    }

    // --------------------------------------------------
    // Validate itineraries
    // --------------------------------------------------

    function validateItineraries() {
        const newErrors = {};

        const dayNumbers = {};

        itineraries.forEach(
            (itinerary, index) => {
                const dayNumber = Number(
                    itinerary.day_number
                );

                if (
                    !itinerary.day_number ||
                    !Number.isInteger(dayNumber) ||
                    dayNumber < 1
                ) {
                    newErrors[
                        `itinerary_${index}_day_number`
                    ] =
                        "Day number must be at least 1.";
                } else if (
                    dayNumbers[dayNumber] !==
                    undefined
                ) {
                    newErrors[
                        `itinerary_${index}_day_number`
                    ] =
                        "This day number already exists.";

                    newErrors[
                        `itinerary_${dayNumbers[dayNumber]}_day_number`
                    ] =
                        "This day number already exists.";
                } else {
                    dayNumbers[dayNumber] = index;
                }

                if (
                    !itinerary.title.trim()
                ) {
                    newErrors[
                        `itinerary_${index}_title`
                    ] =
                        "Day title is required.";
                }

                if (
                    typeof itinerary.breakfast_included !==
                    "boolean"
                ) {
                    newErrors[
                        `itinerary_${index}_breakfast`
                    ] =
                        "Breakfast selection is invalid.";
                }

                if (
                    typeof itinerary.lunch_included !==
                    "boolean"
                ) {
                    newErrors[
                        `itinerary_${index}_lunch`
                    ] =
                        "Lunch selection is invalid.";
                }

                if (
                    typeof itinerary.dinner_included !==
                    "boolean"
                ) {
                    newErrors[
                        `itinerary_${index}_dinner`
                    ] =
                        "Dinner selection is invalid.";
                }
            }
        );

        setItineraryErrors(newErrors);

        return (
            Object.keys(newErrors).length === 0
        );
    }

    // --------------------------------------------------
    // Save pricing tiers
    // --------------------------------------------------

    async function savePricingTiers(
        packageId
    ) {
        for (const tier of pricingTiers) {
            const pricingData = {
                traveller_type:
                    tier.traveller_type,

                min_travellers:
                    Number(
                        tier.min_travellers
                    ),

                max_travellers:
                    tier.max_travellers === "" ||
                    tier.max_travellers === null
                        ? null
                        : Number(
                              tier.max_travellers
                          ),

                price_per_person:
                    Number(
                        tier.price_per_person
                    ),

                currency:
                    tier.currency.toUpperCase(),

                status:
                    Boolean(tier.status),
            };

            await createPackagePricing(
                packageId,
                pricingData
            );
        }
    }

    // --------------------------------------------------
    // Save departures
    // --------------------------------------------------

    async function saveDepartures(
        packageId
    ) {
        for (const departure of departures) {
            const departureData = {
                start_date:
                    departure.start_date,

                end_date:
                    departure.end_date,

                max_travellers:
                    Number(
                        departure.max_travellers
                    ),

                status:
                    departure.status,
            };

            await createPackageDeparture(
                packageId,
                departureData
            );
        }
    }

    // --------------------------------------------------
    // Save itineraries
    // --------------------------------------------------

    async function saveItineraries(
        packageId
    ) {
        for (const itinerary of itineraries) {
            const itineraryData = {
                day_number:
                    Number(
                        itinerary.day_number
                    ),

                title:
                    itinerary.title.trim(),

                description:
                    itinerary.description?.trim() ||
                    null,

                accommodation:
                    itinerary.accommodation?.trim() ||
                    null,

                breakfast_included:
                    Boolean(
                        itinerary.breakfast_included
                    ),

                lunch_included:
                    Boolean(
                        itinerary.lunch_included
                    ),

                dinner_included:
                    Boolean(
                        itinerary.dinner_included
                    ),
            };

            await createPackageItinerary(
                packageId,
                itineraryData
            );
        }
    }

    // --------------------------------------------------
    // Submit package
    // --------------------------------------------------

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setCustomFieldErrors({});
        setOfferErrors({});

        setPricingErrors({});
        setDepartureErrors({});
        setItineraryErrors({});

        // ----------------------------------------------
        // Validate basic form
        // ----------------------------------------------

        const isFormValid =
            validateForm();

        if (!isFormValid) {
            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });

            return;
        }

        // ----------------------------------------------
        // Validate pricing
        // ----------------------------------------------

        const isPricingValid =
            validatePricing();

        if (!isPricingValid) {
            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });

            return;
        }

        // ----------------------------------------------
        // Validate departures
        // ----------------------------------------------

        const areDeparturesValid =
            validateDepartures();

        if (!areDeparturesValid) {
            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });

            return;
        }

        // ----------------------------------------------
        // Validate itineraries
        // ----------------------------------------------

        const areItinerariesValid =
            validateItineraries();

        if (!areItinerariesValid) {
            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });

            return;
        }

        try {
            setSubmitting(true);

            // ------------------------------------------
            // Package payload
            // ------------------------------------------

            const packageData = {
                ...formData,

                duration_days:
                    Number(
                        formData.duration_days
                    ),

                duration_nights:
                    Number(
                        formData.duration_nights
                    ),

                category_id:
                    Number(
                        formData.category_id
                    ),

                destination_ids:
                    formData.destination_ids.map(
                        (id) => Number(id)
                    ),

                // Explicit media relationship
                featured_media_id:
                    featuredMediaId
                        ? Number(
                              featuredMediaId
                          )
                        : null,

                gallery_media_ids:
                    Array.isArray(
                        galleryMediaIds
                    )
                        ? galleryMediaIds
                              .filter(Boolean)
                              .map(
                                  (mediaId) =>
                                      Number(
                                          mediaId
                                      )
                              )
                        : [],
            };

            // ------------------------------------------
            // Create package
            // ------------------------------------------

            const response =
                await createPackage(
                    packageData
                );

            const packageId =
                response.data?.id ||
                response.package?.id ||
                response.id;

            if (!packageId) {
                throw new Error(
                    "Package was created but no package ID was returned."
                );
            }

            // ------------------------------------------
            // Save pricing
            // ------------------------------------------

            if (
                pricingTiers.length > 0
            ) {
                await savePricingTiers(
                    packageId
                );
            }

            // ------------------------------------------
            // Save departures
            // ------------------------------------------

            if (
                departures.length > 0
            ) {
                await saveDepartures(
                    packageId
                );
            }

            // ------------------------------------------
            // Save itineraries
            // ------------------------------------------

            if (
                itineraries.length > 0
            ) {
                await saveItineraries(
                    packageId
                );
            }

            // ------------------------------------------
            // Navigate to package show
            // ------------------------------------------

            navigate(
                `/admin/packages/${packageId}`
            );
        } catch (err) {
            console.error(
                "Package creation error:",
                err
            );

            if (
                err.response?.data?.errors
            ) {
                setErrors(
                    err.response.data.errors
                );
            }

            setError(
                err.response?.data?.message ||
                    err.message ||
                    "Failed to create package."
            );

            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });
        } finally {
            setSubmitting(false);
        }
    }

    // --------------------------------------------------
    // Media change handler
    // --------------------------------------------------

    function handleMediaChange({
        featured_media_id,
        gallery_media_ids,
    }) {
        setFeaturedMediaId(
            featured_media_id || null
        );

        setGalleryMediaIds(
            Array.isArray(
                gallery_media_ids
            )
                ? gallery_media_ids
                : []
        );
    }

    // --------------------------------------------------
    // Loading state
    // --------------------------------------------------

    if (loading) {
        return (
            <div className="flex h-96 items-center justify-center">
                <div className="animate-pulse text-sm font-medium text-slate-500">
                    Loading package form...
                </div>
            </div>
        );
    }

    // --------------------------------------------------
    // Render
    // --------------------------------------------------

    return (
        <div className="mx-auto max-w-7xl space-y-6 pb-12">
            {/* Header */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <button
                        type="button"
                        onClick={() =>
                            navigate(
                                "/admin/packages"
                            )
                        }
                        className="group mb-2 inline-flex items-center text-xs font-semibold text-slate-500 transition hover:text-slate-900"
                    >
                        <span className="mr-1 transition-transform group-hover:-translate-x-1">
                            ←
                        </span>

                        Back to Packages
                    </button>

                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Create Package
                    </h1>

                    <p className="mt-0.5 text-xs text-slate-500">
                        Configure package details,
                        media, pricing, and
                        scheduled departures.
                    </p>
                </div>
            </div>

            {/* General Error */}
            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700 shadow-xs">
                    {error}
                </div>
            )}

            <form
                onSubmit={handleSubmit}
                className="space-y-6"
            >
                {/* ---------------------------------- */}
                {/* Basic Package Information */}
                {/* ---------------------------------- */}

                <PackageForm
                    formData={formData}
                    setFormData={setFormData}
                    errors={errors}
                    setErrors={setErrors}
                    categories={categories}
                    destinations={destinations}
                    submitting={submitting}
                />

                {/* ---------------------------------- */}
                {/* Package Media */}
                {/* ---------------------------------- */}

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-900">
                        Package Media
                    </h2>

                    <PackageMediaManager
                        featuredMediaId={
                            featuredMediaId
                        }
                        galleryMediaIds={
                            galleryMediaIds
                        }
                        onChange={
                            handleMediaChange
                        }
                    />
                </div>

                {/* ---------------------------------- */}
                {/* Custom Fields */}
                {/* ---------------------------------- */}

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-900">
                        Additional Information
                    </h2>

                    <PackageCustomFields
                        values={
                            customFieldValues
                        }
                        setValues={
                            setCustomFieldValues
                        }
                        errors={
                            customFieldErrors
                        }
                    />
                </div>

                {/* ---------------------------------- */}
                {/* Pricing */}
                {/* ---------------------------------- */}

                <PackagePricingBuilder
                    pricingTiers={
                        pricingTiers
                    }
                    setPricingTiers={
                        setPricingTiers
                    }
                    errors={
                        pricingErrors
                    }
                />

                {/* ---------------------------------- */}
                {/* Departures */}
                {/* ---------------------------------- */}

                <PackageDepartureBuilder
                    departures={
                        departures
                    }
                    setDepartures={
                        setDepartures
                    }
                    errors={
                        departureErrors
                    }
                />

                {/* ---------------------------------- */}
                {/* Itineraries */}
                {/* ---------------------------------- */}

                <PackageItineraryBuilder
                    itineraries={
                        itineraries
                    }
                    setItineraries={
                        setItineraries
                    }
                    errors={
                        itineraryErrors
                    }
                />

                {/* ---------------------------------- */}
                {/* Offers */}
                {/* ---------------------------------- */}

                <PackageOfferSelector
                    selectedOfferIds={
                        selectedOfferIds
                    }
                    setSelectedOfferIds={
                        setSelectedOfferIds
                    }
                    errors={
                        offerErrors
                    }
                />

                {/* ---------------------------------- */}
                {/* Action Footer */}
                {/* ---------------------------------- */}

                <div className="flex items-center justify-end gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-xs">
                    <button
                        type="button"
                        onClick={() =>
                            navigate(
                                "/admin/packages"
                            )
                        }
                        disabled={submitting}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500 disabled:opacity-50"
                    >
                        {submitting
                            ? "Creating Package..."
                            : "Create Package"}
                    </button>
                </div>
            </form>
        </div>
    );
}