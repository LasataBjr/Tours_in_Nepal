import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";
import { createPackage } from "../services/packageService";
import { usePageTitle } from "../../../context/PageTitleContext";

import PackageForm from "../components/PackageForm";
import PackageMediaManager from "../components/PackageMediaManager";
import PackageCustomFields from "../components/PackageCustomFields";

export default function PackageCreate() {
    usePageTitle("Create Package", "Create a new tour package");

    const navigate = useNavigate();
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

    const [featuredMediaId, setFeaturedMediaId] = useState(null);
    const [galleryMediaIds, setGalleryMediaIds] = useState([]);

    const [customFieldValues, setCustomFieldValues] = useState({});
    const [customFieldErrors, setCustomFieldErrors] = useState({});

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [errors, setErrors] = useState({});

    useEffect(() => {
        const loadOptions = async () => {
            try {
                setLoading(true);
                setError("");

                const [
                    categoriesResponse,
                    destinationsResponse,
                ] = await Promise.all([
                    api.get(ENDPOINTS.ADMIN.CATEGORIES.INDEX),
                    api.get(ENDPOINTS.ADMIN.DESTINATIONS.INDEX),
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
                console.error("Package create options error:", err);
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

    function validateForm() {
        const newErrors = {};

        if (!formData.category_id) {
            newErrors.category_id = "Please select a category.";
        }

        if (!formData.title.trim()) {
            newErrors.title = "Package title is required.";
        }

        if (!formData.slug.trim()) {
            newErrors.slug = "Package slug is required.";
        }

        if (!formData.short_description.trim()) {
            newErrors.short_description = "Short description is required.";
        }

        if (!formData.description.trim()) {
            newErrors.description = "Package description is required.";
        }

        if (!formData.duration_days) {
            newErrors.duration_days = "Duration in days is required.";
        }

        if (
            formData.duration_nights === "" ||
            formData.duration_nights === null
        ) {
            newErrors.duration_nights = "Duration in nights is required.";
        }

        if (!formData.difficulty) {
            newErrors.difficulty = "Please select a difficulty.";
        }

        if (!formData.group_type) {
            newErrors.group_type = "Please select a group type.";
        }

        if (!formData.status) {
            newErrors.status = "Please select a status.";
        }

        if (
            !Array.isArray(formData.destination_ids) ||
            formData.destination_ids.length === 0
        ) {
            newErrors.destination_ids = "Please select at least one destination.";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        const isValid = validateForm();
        if (!isValid) {
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }

        try {
            setSubmitting(true);

            const packageData = {
                ...formData,
                duration_days: Number(formData.duration_days),
                duration_nights: Number(formData.duration_nights),
                category_id: Number(formData.category_id),
                destination_ids: formData.destination_ids.map((id) => Number(id)),
                featured_media_id: featuredMediaId,
                gallery_media_ids: galleryMediaIds,
            };

            const response = await createPackage(packageData);

            const packageId =
                response.data?.id ||
                response.package?.id ||
                response.id;

            if (packageId) {
                navigate(`/admin/packages/${packageId}`);
            } else {
                navigate("/admin/packages");
            }
        } catch (err) {
            console.error("Package creation error:", err);

            if (err.response?.data?.errors) {
                setErrors(err.response.data.errors);
            }

            setError(
                err.response?.data?.message || "Failed to create package."
            );

            window.scrollTo({ top: 0, behavior: "smooth" });
        } finally {
            setSubmitting(false);
        }
    }

    function handleMediaChange({ featured_media_id, gallery_media_ids }) {
        setFeaturedMediaId(featured_media_id);
        setGalleryMediaIds(gallery_media_ids);
    }

    if (loading) {
        return (
            <div className="flex h-96 items-center justify-center">
                <div className="text-sm font-medium text-slate-500 animate-pulse">
                    Loading package form...
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-7xl space-y-6 pb-12">
            {/* Header Section */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <button
                        type="button"
                        onClick={() => navigate("/admin/packages")}
                        className="group mb-2 inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
                    >
                        <span className="mr-1 transition-transform group-hover:-translate-x-1">←</span>
                        Back to Packages
                    </button>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Create Package
                    </h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Configure itinerary details, pricing attributes, and destination links.
                    </p>
                </div>
            </div>

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700 shadow-xs">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Main Package Form Fields */}
                <PackageForm
                    formData={formData}
                    setFormData={setFormData}
                    errors={errors}
                    setErrors={setErrors}
                    categories={categories}
                    destinations={destinations}
                    submitting={submitting}
                />

                {/* Media Manager Section */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h2 className="text-sm font-bold tracking-wider text-slate-900 uppercase mb-4">
                        Package Media
                    </h2>
                    <PackageMediaManager
                        featuredMediaId={featuredMediaId}
                        galleryMediaIds={galleryMediaIds}
                        onChange={handleMediaChange}
                    />
                </div>

                {/* Custom Fields Section */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h2 className="text-sm font-bold tracking-wider text-slate-900 uppercase mb-4">
                        Additional Information
                    </h2>
                    <PackageCustomFields
                        values={customFieldValues}
                        setValues={setCustomFieldValues}
                        errors={customFieldErrors}
                    />
                </div>

                {/* Action Footer Bar */}
                <div className="flex items-center justify-end gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-xs">
                    <button
                        type="button"
                        onClick={() => navigate("/admin/packages")}
                        disabled={submitting}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 transition disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-500 transition disabled:opacity-50"
                    >
                        {submitting ? "Creating Package..." : "Create Package"}
                    </button>
                </div>
            </form>
        </div>
    );
}