import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import PackageForm from "../components/PackageForm";
import { createPackage } from "../services/packageService";
import PackageMediaManager from "../components/PackageMediaManager";

import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

import { usePageTitle } from "../../../context/PageTitleContext";

export default function PackageCreate() {
    usePageTitle("Create Package", "Create a new tour package");
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [destinations, setDestinations] = useState([]);

    const [featuredMediaId, setFeaturedMediaId] = useState(null);
const [galleryMediaIds, setGalleryMediaIds] = useState([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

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

    const handleSubmit = async (formData) => {
        try {
            setSubmitting(true);
            setError("");

            const packageData = {
                ...formData,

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
            console.error(
                "Package creation error:",
                err
            );

            setError(
                err.response?.data?.message ||
                    "Failed to create package."
            );

            throw err;
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="p-6">
                <p className="text-sm text-gray-600">
                    Loading package form...
                </p>
            </div>
        );
    }

    return (
        <div className="p-6">

            {/* Header */}
            <div className="mb-6">

                <button
                    type="button"
                    onClick={() =>
                        navigate("/admin/packages")
                    }
                    className="mb-3 text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                    ← Back to Packages
                </button>

                <h1 className="text-2xl font-bold text-gray-900">
                    Create Package
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Create a new tour package.
                </p>

            </div>

            {/* Error */}
            {error && (
                <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Form */}
            <PackageForm
                categories={categories}
                destinations={destinations}
                onSubmit={handleSubmit}
                submitting={submitting}
            />

            <PackageMediaManager
                featuredMediaId={featuredMediaId}
                galleryMediaIds={galleryMediaIds}
                onChange={({ featured_media_id, gallery_media_ids }) => {
                    setFeaturedMediaId(featured_media_id);
                    setGalleryMediaIds(gallery_media_ids);
                }}
            />

        </div>
    );
}