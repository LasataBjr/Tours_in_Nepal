import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiSave } from "react-icons/fi";

import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";
import { getPackage, updatePackage } from "../services/packageService";
import {
    getPackagePricings,
    createPackagePricing,
    updatePackagePricing,
    deletePackagePricing,
} from "../services/packagePricingService";
import {
    getPackageDepartures,
    createPackageDeparture,
    updatePackageDeparture,
    deletePackageDeparture,
} from "../services/packageDepartureService";
import {
    getPackageItineraries,
    createPackageItinerary,
    updatePackageItinerary,
    deletePackageItinerary,
} from "../services/packageItineraryService";

import { usePageTitle } from "../../../context/PageTitleContext";
import PackageForm from "../components/PackageForm";
import PackageMediaManager from "../components/PackageMediaManager";
import PackageCustomFields from "../components/PackageCustomFields";
import PackagePricingBuilder from "../components/PackagePricingBuilder";
import PackageDepartureBuilder from "../components/PackageDepartureBuilder";
import PackageItineraryBuilder from "../components/PackageItineraryBuilder";
import PackageOfferSelector from "../components/PackageOfferSelector";

function unwrapList(response) {
    const payload = response?.data ?? response;
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.items)) return payload.items;
    return [];
}

function customFieldValue(value) {
    if (value && typeof value === "object" && !Array.isArray(value)) {
        return value.value ?? value.field_value ?? "";
    }
    return value ?? "";
}

function toPricingPayload(tier) {
    return {
        traveller_type: tier.traveller_type,
        min_travellers: Number(tier.min_travellers),
        max_travellers:
            tier.max_travellers === "" || tier.max_travellers == null
                ? null
                : Number(tier.max_travellers),
        price_per_person: Number(tier.price_per_person),
        currency: String(tier.currency || "USD").toUpperCase(),
        status: Boolean(tier.status),
    };
}

function toDeparturePayload(departure) {
    return {
        start_date: departure.start_date,
        end_date: departure.end_date,
        max_travellers: Number(departure.max_travellers),
        status: departure.status,
    };
}

function toItineraryPayload(itinerary) {
    return {
        day_number: Number(itinerary.day_number),
        title: String(itinerary.title ?? "").trim(),
        description: String(itinerary.description ?? "").trim() || null,
        accommodation: String(itinerary.accommodation ?? "").trim() || null,
        breakfast_included: Boolean(itinerary.breakfast_included),
        lunch_included: Boolean(itinerary.lunch_included),
        dinner_included: Boolean(itinerary.dinner_included),
    };
}

export default function PackageEdit() {
    usePageTitle("Edit Package", "Update an existing tour package");

    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        category_id: "",
        title: "",
        slug: "",
        short_description: "",
        description: "",
        duration_days: "",
        duration_nights: "",
        group_type: "Group",
        featured: false,
        status: "active",
        destination_ids: [],
    });

    const [categories, setCategories] = useState([]);
    const [destinations, setDestinations] = useState([]);

    const [featuredMediaId, setFeaturedMediaId] = useState(null);
    const [galleryMediaIds, setGalleryMediaIds] = useState([]);
    const [initialMediaList, setInitialMediaList] = useState([]);

    const [customFieldValues, setCustomFieldValues] = useState({});
    const [customFieldErrors, setCustomFieldErrors] = useState({});
    const [originalDifficulty, setOriginalDifficulty] = useState("");

    const [pricingTiers, setPricingTiers] = useState([]);
    const [originalPricingIds, setOriginalPricingIds] = useState([]);
    const [pricingErrors, setPricingErrors] = useState({});

    const [departures, setDepartures] = useState([]);
    const [originalDepartureIds, setOriginalDepartureIds] = useState([]);
    const [departureErrors, setDepartureErrors] = useState({});

    const [itineraries, setItineraries] = useState([]);
    const [originalItineraryIds, setOriginalItineraryIds] = useState([]);
    const [itineraryErrors, setItineraryErrors] = useState({});

    const [selectedOfferIds, setSelectedOfferIds] = useState([]);
    const [offerErrors, setOfferErrors] = useState({});

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [errors, setErrors] = useState({});

    useEffect(() => {
        let cancelled = false;

        async function loadData() {
            try {
                setLoading(true);
                setError("");
                setSuccess("");

                const [packageResponse, categoriesResponse, destinationsResponse] =
                    await Promise.all([
                        getPackage(id),
                        api.get(ENDPOINTS.ADMIN.CATEGORIES.INDEX),
                        api.get(ENDPOINTS.ADMIN.DESTINATIONS.INDEX),
                    ]);

                const packageData =
                    packageResponse?.data?.data ??
                    packageResponse?.data?.package ??
                    packageResponse?.data ??
                    packageResponse?.package ??
                    packageResponse;

                if (!packageData) {
                    throw new Error("The package response was empty.");
                }

                const [pricingResponse, departureResponse, itineraryResponse] =
                    await Promise.all([
                        getPackagePricings(id),
                        getPackageDepartures(id),
                        getPackageItineraries(id),
                    ]);

                if (cancelled) return;

                setCategories(unwrapList(categoriesResponse));
                setDestinations(unwrapList(destinationsResponse));

                setFormData({
                    category_id: packageData.category_id ?? packageData.category?.id ?? "",
                    title: packageData.title ?? "",
                    slug: packageData.slug ?? "",
                    short_description: packageData.short_description ?? "",
                    description: packageData.description ?? "",
                    duration_days: packageData.duration_days ?? "",
                    duration_nights: packageData.duration_nights ?? "",
                    group_type: packageData.group_type ?? "Group",
                    featured: Boolean(packageData.featured),
                    status: packageData.status ?? "active",
                    destination_ids: Array.isArray(packageData.destinations)
                        ? packageData.destinations.map((destination) => destination.id)
                        : Array.isArray(packageData.destination_ids)
                          ? packageData.destination_ids
                          : [],
                });

                const loadedCustomFields = {
                    ...(packageData.custom_fields ?? {}),
                };
                const difficultyFromCustomFields = customFieldValue(
                    loadedCustomFields.difficulty
                );
                const mainDifficulty = packageData.difficulty ?? "";
                setOriginalDifficulty(mainDifficulty);

                if (
                    (loadedCustomFields.difficulty === undefined ||
                        loadedCustomFields.difficulty === null ||
                        loadedCustomFields.difficulty === "") &&
                    mainDifficulty !== ""
                ) {
                    loadedCustomFields.difficulty = mainDifficulty;
                } else if (difficultyFromCustomFields !== "") {
                    loadedCustomFields.difficulty = difficultyFromCustomFields;
                }
                setCustomFieldValues(loadedCustomFields);

                const coverId =
                    packageData.media?.cover?.id ??
                    packageData.featured_media_id ??
                    packageData.featured_media?.id ??
                    null;
                const galleryIds = Array.isArray(packageData.media?.gallery)
                    ? packageData.media.gallery.map((media) => media.id)
                    : Array.isArray(packageData.gallery_media_ids)
                      ? packageData.gallery_media_ids
                      : Array.isArray(packageData.gallery_media)
                        ? packageData.gallery_media.map((media) => media.id)
                        : [];

                setFeaturedMediaId(coverId);
                setGalleryMediaIds(galleryIds);

                const mediaObjects = [];
                const coverObject = packageData.media?.cover ?? packageData.featured_media;
                if (coverObject) mediaObjects.push(coverObject);

                const galleryObjects = Array.isArray(packageData.media?.gallery)
                    ? packageData.media.gallery
                    : Array.isArray(packageData.gallery_media)
                      ? packageData.gallery_media
                      : [];

                galleryObjects.forEach((media) => {
                    if (!mediaObjects.some((item) => item.id === media.id)) {
                        mediaObjects.push(media);
                    }
                });
                setInitialMediaList(mediaObjects);

                const loadedPricing = unwrapList(pricingResponse);
                const loadedDepartures = unwrapList(departureResponse);
                const loadedItineraries = unwrapList(itineraryResponse);

                setPricingTiers(loadedPricing);
                setOriginalPricingIds(loadedPricing.map((item) => item.id).filter(Boolean));

                setDepartures(loadedDepartures);
                setOriginalDepartureIds(loadedDepartures.map((item) => item.id).filter(Boolean));

                setItineraries(loadedItineraries);
                setOriginalItineraryIds(loadedItineraries.map((item) => item.id).filter(Boolean));

                const rawOffers = packageData.offers || [];
                setSelectedOfferIds(rawOffers.map((o) => o.id));

            } catch (err) {
                console.error("Package edit loading error:", err);
                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                            err.message ||
                            "Failed to load package information."
                    );
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        loadData();
        return () => {
            cancelled = true;
        };
    }, [id]);

    function validateForm() {
        const newErrors = {};

        if (!formData.category_id) newErrors.category_id = "Please select a category.";
        if (!formData.title.trim()) newErrors.title = "Package title is required.";
        if (!formData.slug.trim()) newErrors.slug = "Package slug is required.";
        if (!formData.short_description.trim()) {
            newErrors.short_description = "Short description is required.";
        }
        if (!formData.description.trim()) {
            newErrors.description = "Package description is required.";
        }
        if (!formData.duration_days) {
            newErrors.duration_days = "Duration in days is required.";
        }
        if (formData.duration_nights === "" || formData.duration_nights === null) {
            newErrors.duration_nights = "Duration in nights is required.";
        }
        if (!formData.group_type) newErrors.group_type = "Please select a group type.";
        if (!formData.status) newErrors.status = "Please select a status.";
        if (!Array.isArray(formData.destination_ids) || formData.destination_ids.length === 0) {
            newErrors.destination_ids = "Please select at least one destination.";
        }

        const difficulty = String(
            customFieldValue(customFieldValues.difficulty) || originalDifficulty
        ).trim();
        if (!difficulty) {
            newErrors.difficulty = "Please select a difficulty in Additional Information.";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }

    async function syncRecords({
        currentItems,
        originalIds,
        createItem,
        updateItem,
        deleteItem,
        toPayload,
    }) {
        const currentIds = currentItems.map((item) => item.id).filter(Boolean);

        for (const item of currentItems) {
            const payload = toPayload(item);
            if (item.id) {
                await updateItem(item.id, payload);
            } else {
                await createItem(payload);
            }
        }

        const removedIds = originalIds.filter((originalId) => !currentIds.includes(originalId));
        for (const recordId of removedIds) {
            await deleteItem(recordId);
        }
    }

    async function handleSubmit(event) {
        if (event) event.preventDefault();
        setError("");
        setSuccess("");
        setCustomFieldErrors({});
        setPricingErrors({});
        setDepartureErrors({});
        setItineraryErrors({});
        setOfferErrors({});

        if (!validateForm()) {
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }

        try {
            setSubmitting(true);

            const difficulty = String(
                customFieldValue(customFieldValues.difficulty) || originalDifficulty
            ).trim();

            const packagePayload = {
                ...formData,
                difficulty,
                duration_days: Number(formData.duration_days),
                duration_nights: Number(formData.duration_nights),
                category_id: Number(formData.category_id),
                destination_ids: formData.destination_ids.map((destinationId) =>
                    Number(destinationId)
                ),
                featured_media_id: featuredMediaId ? Number(featuredMediaId) : null,
                gallery_media_ids: Array.isArray(galleryMediaIds)
                    ? galleryMediaIds.filter(Boolean).map((mediaId) => Number(mediaId))
                    : [],
                offer_ids: selectedOfferIds.map((offerId) => Number(offerId)),
            };

            await updatePackage(id, packagePayload);

            if (customFieldValues && Object.keys(customFieldValues).length > 0) {
                try {
                    await api.post(ENDPOINTS.ADMIN.CUSTOM_FIELDS.SYNC_VALUES, {
                        entity_type: "package",
                        entity_id: Number(id),
                        fields: customFieldValues,
                    });
                } catch (customFieldError) {
                    console.error("Custom field sync error:", customFieldError);
                    setCustomFieldErrors(customFieldError.response?.data?.errors || {});
                    throw customFieldError;
                }
            }

            await syncRecords({
                currentItems: pricingTiers,
                originalIds: originalPricingIds,
                createItem: (payload) => createPackagePricing(id, payload),
                updateItem: updatePackagePricing,
                deleteItem: deletePackagePricing,
                toPayload: toPricingPayload,
            });

            await syncRecords({
                currentItems: departures,
                originalIds: originalDepartureIds,
                createItem: (payload) => createPackageDeparture(id, payload),
                updateItem: updatePackageDeparture,
                deleteItem: deletePackageDeparture,
                toPayload: toDeparturePayload,
            });

            await syncRecords({
                currentItems: itineraries,
                originalIds: originalItineraryIds,
                createItem: (payload) => createPackageItinerary(id, payload),
                updateItem: updatePackageItinerary,
                deleteItem: deletePackageItinerary,
                toPayload: toItineraryPayload,
            });

            setSuccess("Package updated successfully. Redirecting to package details...");
            window.setTimeout(() => navigate(`/admin/packages/${id}`), 1500);
        } catch (err) {
            console.error("Package update error:", err);
            if (err.response?.data?.errors) setErrors(err.response.data.errors);
            setError(
                err.response?.data?.message ||
                    err.message ||
                    "Failed to update package. Some related records may have been saved before the error."
            );
            window.scrollTo({ top: 0, behavior: "smooth" });
        } finally {
            setSubmitting(false);
        }
    }

    function handleMediaChange({ featured_media_id, gallery_media_ids }) {
        setFeaturedMediaId(featured_media_id || null);
        setGalleryMediaIds(Array.isArray(gallery_media_ids) ? gallery_media_ids : []);
    }

    if (loading) {
        return (
            <div className="flex h-96 items-center justify-center">
                <div className="animate-pulse text-sm font-medium text-slate-500">
                    Loading package...
                </div>
            </div>
        );
    }

    if (error && !formData.title) {
        return (
            <div className="mx-auto max-w-7xl py-8">
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
                    {error}
                </div>
                <button
                    type="button"
                    onClick={() => navigate("/admin/packages")}
                    className="mt-4 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                    Back to Packages
                </button>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-7xl space-y-6 pb-12">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/80 pb-5">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => navigate("/admin/packages")}
                        className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 transition shadow-xs"
                        title="Back to Packages"
                    >
                        <FiArrowLeft className="h-5 w-5" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                            Editing: {formData.title || "Tour Package"}
                        </h1>
                        <p className="mt-0.5 text-xs text-slate-500 font-mono">
                            Slug: /{formData.slug || "package-slug"}
                        </p>
                    </div>
                </div>

                {/* Top Action Button */}
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={submitting || Boolean(success)}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500 disabled:opacity-50"
                    >
                        <FiSave className="h-4 w-4" />
                        {submitting ? "Saving..." : success ? "Updated Successfully" : "Save Changes"}
                    </button>
                </div>
            </div>

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700 shadow-xs">
                    {error}
                </div>
            )}
            {success && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-700 shadow-xs">
                    {success}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                <PackageForm
                    formData={formData}
                    setFormData={setFormData}
                    errors={errors}
                    setErrors={setErrors}
                    categories={categories}
                    destinations={destinations}
                    submitting={submitting}
                />

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-900">
                        Package Media
                    </h2>
                    <PackageMediaManager
                        featuredMediaId={featuredMediaId}
                        galleryMediaIds={galleryMediaIds}
                        initialMedia={initialMediaList}
                        onChange={handleMediaChange}
                    />
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-900">
                        Additional Information
                    </h2>
                    <PackageCustomFields
                        values={customFieldValues}
                        setValues={setCustomFieldValues}
                        errors={{ ...customFieldErrors, ...errors }}
                    />
                </div>

                <PackagePricingBuilder
                    pricingTiers={pricingTiers}
                    setPricingTiers={setPricingTiers}
                    errors={pricingErrors}
                />

                <PackageDepartureBuilder
                    departures={departures}
                    setDepartures={setDepartures}
                    errors={departureErrors}
                />

                <PackageItineraryBuilder
                    itineraries={itineraries}
                    setItineraries={setItineraries}
                    errors={itineraryErrors}
                />

                <PackageOfferSelector
                    selectedOfferIds={selectedOfferIds}
                    setSelectedOfferIds={setSelectedOfferIds}
                    errors={offerErrors}
                />

                
            </form>
        </div>
    );
}