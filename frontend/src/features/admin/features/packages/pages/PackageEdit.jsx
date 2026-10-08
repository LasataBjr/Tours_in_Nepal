import { useEffect, useState } from "react";
import { useNavigate, useParams, } from "react-router-dom";
import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";
import { getPackage, updatePackage, } from "../services/packageService";
import { usePageTitle } from "../../../context/PageTitleContext";
import PackageForm from "../components/PackageForm";
import PackageMediaManager from "../components/PackageMediaManager";
import PackageCustomFields from "../components/PackageCustomFields";

export default function PackageEdit() {
    usePageTitle(
        "Edit Package",
        "Update an existing tour package"
    );

    const { id } = useParams();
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

    const [featuredMediaId, setFeaturedMediaId] = useState(null);
    const [galleryMediaIds, setGalleryMediaIds] = useState([]);

    /*This is only used to give PackageMediaManager the actual media objects when editing. */
    const [initialMediaList, setInitialMediaList] = useState([]);

    // --------------------------------------------------
    // Custom fields
    // --------------------------------------------------

    const [customFieldValues, setCustomFieldValues] = useState({});
    const [customFieldErrors, setCustomFieldErrors] = useState({});

    // --------------------------------------------------
    // Page state
    // --------------------------------------------------

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [errors, setErrors] = useState({});

    // --------------------------------------------------
    // Load package
    // --------------------------------------------------

    useEffect(() => {
        async function loadData() {
            try {
                setLoading(true);
                setError("");
                setSuccess("");

                const [
                    packageResponse,
                    categoriesResponse,
                    destinationsResponse,
                ] = await Promise.all([
                    getPackage(id),

                    api.get(
                        ENDPOINTS.ADMIN.CATEGORIES.INDEX
                    ),

                    api.get(
                        ENDPOINTS.ADMIN.DESTINATIONS.INDEX
                    ),
                ]);

                // --------------------------------------
                // Normalize package response
                // --------------------------------------

                const packageData =
                    packageResponse.data ||
                    packageResponse.package ||
                    packageResponse;

                // --------------------------------------
                // Categories
                // --------------------------------------

                setCategories(
                    categoriesResponse.data.data ||
                        categoriesResponse.data ||
                        []
                );

                // --------------------------------------
                // Destinations
                // --------------------------------------

                setDestinations(
                    destinationsResponse.data.data ||
                        destinationsResponse.data ||
                        []
                );

                // --------------------------------------
                // Basic package form data
                // --------------------------------------

                setFormData({
                    category_id:
                        packageData.category_id ??
                        packageData.category?.id ??
                        "",

                    title:
                        packageData.title ||
                        "",

                    slug:
                        packageData.slug ||
                        "",

                    short_description:
                        packageData.short_description ||
                        "",

                    description:
                        packageData.description ||
                        "",

                    duration_days:
                        packageData.duration_days ??
                        "",

                    duration_nights:
                        packageData.duration_nights ??
                        "",

                    difficulty:
                        packageData.difficulty ||
                        "Moderate",

                    group_type:
                        packageData.group_type ||
                        "Small Group",

                    featured:
                        Boolean(
                            packageData.featured
                        ),

                    status:
                        packageData.status ||
                        "active",

                    destination_ids:
                        Array.isArray(
                            packageData.destinations
                        )
                            ? packageData.destinations.map(
                                  (destination) =>
                                      destination.id
                              )
                            : [],
                });

                // --------------------------------------
                // Featured media
                // --------------------------------------

                /*
                 * IMPORTANT:
                 *
                 * We now use the actual cover/featured
                 * media ID from the backend.
                 *
                 * We do NOT assume the first gallery
                 * image is featured.
                 */

                const coverId =
                    packageData.media?.cover?.id ??
                    packageData.featured_media_id ??
                    null;

                // --------------------------------------
                // Gallery media
                // --------------------------------------

                const galleryIds =
                    Array.isArray(
                        packageData.media?.gallery
                    )
                        ? packageData.media.gallery.map(
                              (media) =>
                                  media.id
                          )
                        : Array.isArray(
                              packageData.gallery_media_ids
                          )
                        ? packageData.gallery_media_ids
                        : [];

                setFeaturedMediaId(coverId);
                setGalleryMediaIds(galleryIds);

                // --------------------------------------
                // Build media object list
                // --------------------------------------

                /*
                 * PackageMediaManager needs the actual
                 * media objects when editing.
                 *
                 * We put the cover first only for the
                 * initial display order.
                 *
                 * The actual featured state is controlled
                 * by featuredMediaId.
                 */

                const mediaObjects = [];

                if (
                    packageData.media?.cover
                ) {
                    mediaObjects.push(
                        packageData.media.cover
                    );
                } else if (
                    packageData.featured_media
                ) {
                    mediaObjects.push(
                        packageData.featured_media
                    );
                }

                if (
                    Array.isArray(
                        packageData.media?.gallery
                    )
                ) {
                    packageData.media.gallery.forEach(
                        (media) => {
                            if (
                                !mediaObjects.some(
                                    (item) =>
                                        item.id ===
                                        media.id
                                )
                            ) {
                                mediaObjects.push(
                                    media
                                );
                            }
                        }
                    );
                } else if (
                    Array.isArray(
                        packageData.gallery_media
                    )
                ) {
                    packageData.gallery_media.forEach(
                        (media) => {
                            if (
                                !mediaObjects.some(
                                    (item) =>
                                        item.id ===
                                        media.id
                                )
                            ) {
                                mediaObjects.push(
                                    media
                                );
                            }
                        }
                    );
                }

                setInitialMediaList(mediaObjects);

                // --------------------------------------
                // Custom fields
                // --------------------------------------

                setCustomFieldValues(
                    packageData.custom_fields ||
                        {}
                );
            } catch (err) {
                console.error(
                    "Package edit loading error:",
                    err
                );

                setError(
                    err.response?.data?.message ||
                        "Failed to load package information."
                );
            } finally {
                setLoading(false);
            }
        }

        loadData();
    }, [id]);

    // --------------------------------------------------
    // Validate form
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

        if (
            !formData.short_description.trim()
        ) {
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
            !Array.isArray(
                formData.destination_ids
            ) ||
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
    // Submit update
    // --------------------------------------------------

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSuccess("");
        setCustomFieldErrors({});

        if (!validateForm()) {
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

            const packagePayload = {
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
                        (destinationId) =>
                            Number(
                                destinationId
                            )
                    ),

                /*
                 * Explicit featured media.
                 *
                 * null means no featured image.
                 */
                featured_media_id:
                    featuredMediaId
                        ? Number(
                              featuredMediaId
                          )
                        : null,

                /*
                 * Only gallery media IDs.
                 *
                 * The featured media is NOT automatically
                 * inserted here by this page.
                 */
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
            // Update package
            // ------------------------------------------

            await updatePackage(
                id,
                packagePayload
            );

            // ------------------------------------------
            // Sync custom fields
            // ------------------------------------------

            if (
                customFieldValues &&
                Object.keys(
                    customFieldValues
                ).length > 0
            ) {
                try {
                    await api.post(
                        ENDPOINTS.ADMIN.CUSTOM_FIELDS
                            .SYNC_VALUES,
                        {
                            entity_type:
                                "package",

                            entity_id:
                                Number(id),

                            fields:
                                customFieldValues,
                        }
                    );
                } catch (
                    customFieldError
                ) {
                    console.error(
                        "Custom field sync error:",
                        customFieldError
                    );

                    setCustomFieldErrors(
                        customFieldError.response
                            ?.data?.errors ||
                            {}
                    );

                    throw customFieldError;
                }
            }

            // ------------------------------------------
            // Success message
            // ------------------------------------------

            setSuccess(
                "Package updated successfully. Redirecting to packages..."
            );

            // ------------------------------------------
            // Return to package index
            // ------------------------------------------

            setTimeout(() => {
                navigate("/admin/packages");
            }, 1500);

        } catch (err) {
            console.error(
                "Package update error:",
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
                    "Failed to update package."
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

    /*
     * PackageMediaManager now returns:
     *
     * {
     *     featured_media_id,
     *     gallery_media_ids
     * }
     *
     * We no longer calculate featured media from
     * updatedMediaList[0].
     */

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
                    Loading package...
                </div>
            </div>
        );
    }

    // --------------------------------------------------
    // Error state
    // --------------------------------------------------

    if (error && !formData.title) {
        return (
            <div className="mx-auto max-w-7xl py-8">
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
                    {error}
                </div>

                <button
                    type="button"
                    onClick={() =>
                        navigate(
                            "/admin/packages"
                        )
                    }
                    className="mt-4 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                    Back to Packages
                </button>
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
                        Edit Package
                    </h1>

                    <p className="mt-0.5 text-xs text-slate-500">
                        Update package details,
                        destinations, media, and
                        additional information.
                    </p>
                </div>
            </div>

            {/* General Error */}

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700 shadow-xs">
                    {error}
                </div>
            )}

            {/* Success Message */}

            {success && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-700 shadow-xs">
                    {success}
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
                        initialMedia={
                            initialMediaList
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
                {/* Action Footer */}
                {/* ---------------------------------- */}

                <div className="flex items-center justify-end gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-xs">
                    <button
                        type="button"
                        onClick={() =>
                            navigate(
                                `/admin/packages/${id}`
                            )
                        }
                        disabled={submitting}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={
                            submitting ||
                            Boolean(success)
                        }
                        className="rounded-xl bg-brand-blue px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-90 disabled:opacity-50"
                    >
                        {submitting
                            ? "Saving Changes..."
                            : success
                            ? "Updated Successfully"
                            : "Save Changes"}
                    </button>
                </div>
            </form>
        </div>
    );
}

