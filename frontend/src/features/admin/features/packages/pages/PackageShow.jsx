import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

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
            <div className="p-6">
                <p className="text-gray-600">Loading package...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6">
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
                    {error}
                </div>

                <button
                    onClick={() => navigate("/admin/packages")}
                    className="mt-4 rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
                >
                    Back to Packages
                </button>
            </div>
        );
    }

    if (!packageData) {
        return (
            <div className="p-6">
                <p className="text-gray-600">
                    Package not found.
                </p>
            </div>
        );
    }

    return (
        <div className="p-6">

            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <div className="mb-2">
                        <Link
                            to="/admin/packages"
                            className="text-sm text-blue-600 hover:underline"
                        >
                            ← Back to Packages
                        </Link>
                    </div>

                    <h1 className="text-2xl font-bold text-gray-900">
                        {packageData.title}
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        /{packageData.slug}
                    </p>
                </div>

                <div className="flex gap-2">
                    <Link
                        to={`/admin/packages/${packageData.id}/edit`}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        Edit Package
                    </Link>
                </div>
            </div>

            {/* Status */}
            <div className="mb-6 flex flex-wrap gap-3">
                <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700">
                    Status: {packageData.status}
                </span>

                <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700">
                    Difficulty: {packageData.difficulty}
                </span>

                <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700">
                    Group: {packageData.group_type}
                </span>

                {packageData.featured && (
                    <span className="rounded-full bg-yellow-100 px-3 py-1 text-sm font-medium text-yellow-700">
                        Featured
                    </span>
                )}
            </div>

            {/* Basic Information */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

                <h2 className="mb-5 text-lg font-semibold text-gray-900">
                    Basic Information
                </h2>

                <div className="grid gap-6 md:grid-cols-2">

                    <div>
                        <p className="text-sm text-gray-500">
                            Category
                        </p>

                        <p className="mt-1 font-medium text-gray-900">
                            {packageData.category?.name || "—"}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-gray-500">
                            Duration
                        </p>

                        <p className="mt-1 font-medium text-gray-900">
                            {packageData.duration_days} Days /{" "}
                            {packageData.duration_nights} Nights
                        </p>
                    </div>

                    <div className="md:col-span-2">
                        <p className="text-sm text-gray-500">
                            Short Description
                        </p>

                        <p className="mt-1 text-gray-800">
                            {packageData.short_description || "—"}
                        </p>
                    </div>

                    <div className="md:col-span-2">
                        <p className="text-sm text-gray-500">
                            Description
                        </p>

                        <div
                            className="prose mt-2 max-w-none text-gray-800"
                            dangerouslySetInnerHTML={{
                                __html: packageData.description || "—",
                            }}
                        />
                    </div>

                </div>
            </div>

            {/* Destinations */}
            <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

                <h2 className="mb-4 text-lg font-semibold text-gray-900">
                    Destinations
                </h2>

                {packageData.destinations?.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                        {packageData.destinations.map((destination) => (
                            <span
                                key={destination.id}
                                className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700"
                            >
                                {destination.name}
                            </span>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-gray-500">
                        No destinations assigned.
                    </p>
                )}

            </div>

        </div>
    );
}