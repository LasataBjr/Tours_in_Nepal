import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
    FiArrowLeft,
    FiEdit2,
    FiMapPin,
    FiImage,
    FiInfo,
} from "react-icons/fi";

import { getAdminDestination } from "../services/destinationServices";
import { usePageTitle } from "../../../context/PageTitleContext";

export default function DestinationShow() {
    usePageTitle('Destination Details', 'View and manage this destination');
    const { id } = useParams();
    const navigate = useNavigate();

    const [destination, setDestination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchDestination() {
            try {
                setLoading(true);
                setError("");

                const response = await getAdminDestination(id);
                setDestination(response.data ?? response);
            } catch (err) {
                console.error("Failed to load destination:", err);
                setError(
                    err.response?.data?.message ||
                    "Could not load this destination."
                );
            } finally {
                setLoading(false);
            }
        }

        if (id) fetchDestination();
    }, [id]);

    // Helper to clean up empty list items or trailing empty paragraphs from the rich text editor
    const cleanHtmlContent = (htmlString) => {
        if (!htmlString) return "";
        return htmlString
            .replace(/<li>\s*<p>\s*<\/p>\s*<\/li>/g, "") // Remove empty list tags
            .replace(/<ul>\s*<\/ul>/g, "")              // Remove empty lists
            .replace(/<p>\s*<\/p>/g, "");               // Remove empty paragraphs
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-blue border-t-transparent" />
                <span className="ml-3 text-sm font-medium text-text-secondary">Loading destination...</span>
            </div>
        );
    }
        

    if (error || !destination) {
        return (
            <div className="space-y-4 p-6">
                <p className="text-sm text-rose-600">
                    {error || "Destination not found."}
                </p>
                <button
                    onClick={() => navigate("/admin/destinations")}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
                >
                    Back to Destinations
                </button>
            </div>
        );
    }

    const cover =
        destination.media?.cover?.url ||
        destination.featured_media_url ||
        destination.banner?.url ||
        "";

    const gallery =
        destination.media?.gallery ||
        destination.gallery ||
        [];

    // Extract custom fields safely whether stored as an object map or array
    const rawCustomFields = destination.custom_fields || {};
    const customFieldsList = Array.isArray(rawCustomFields)
        ? rawCustomFields
        : Object.entries(rawCustomFields).map(([key, value]) => ({
              key,
              name: key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
              value,
          }));

    return (
        <div className="mx-auto max-w-5xl space-y-6 pb-12">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100"
                        aria-label="Go back"
                    >
                        <FiArrowLeft className="h-5 w-5" />
                    </button>

                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            Destination Details
                        </h1>
                        <p className="text-sm text-slate-500">
                            View destination information and media.
                        </p>
                    </div>
                </div>

                <Link
                    to={`/admin/destinations/${destination.id}/edit`}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
                >
                    <FiEdit2 className="h-4 w-4" />
                    Edit Destination
                </Link>
            </div>

            {/* Banner */}
            {cover ? (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    <img
                        src={cover}
                        alt={`${destination.name} banner`}
                        className="h-64 w-full object-cover"
                    />
                </div>
            ) : (
                <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                    <div className="text-center">
                        <FiImage className="mx-auto mb-2 h-8 w-8" />
                        <p className="text-sm">No banner image</p>
                    </div>
                </div>
            )}

            {/* Main details */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            {destination.name}
                        </h2>
                        <p className="mt-1 font-mono text-xs text-slate-400">
                            /{destination.slug}
                        </p>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-600">
                        <FiMapPin className="text-emerald-600" />
                        {destination.country || "Country not specified"}
                    </div>

                    <div className="border-t border-slate-100 pt-4">
                        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-600">
                            Description
                        </h3>

                        {destination.description ? (
                            <div
                                className="prose prose-sm max-w-none text-slate-700"
                                dangerouslySetInnerHTML={{
                                    __html: cleanHtmlContent(destination.description),
                                }}
                            />
                        ) : (
                            <p className="text-sm italic text-slate-400">
                                No description provided.
                            </p>
                        )}
                    </div>
                </section>

                <aside className="space-y-6">
                    {/* Publishing Status */}
                    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
                        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                            Publishing
                        </h2>

                        <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-600">
                                Status
                            </span>
                            <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                    destination.status === true ||
                                    destination.status === 1
                                        ? "bg-emerald-50 text-emerald-700"
                                        : "bg-slate-100 text-slate-600"
                                }`}
                            >
                                {destination.status === true ||
                                destination.status === 1
                                    ? "Active"
                                    : "Inactive"}
                            </span>
                        </div>
                    </section>

                    {/* Quick Facts / Custom Fields Card */}
                    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                            <FiInfo className="text-emerald-600" />
                            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                                Quick Facts
                            </h2>
                        </div>

                        {customFieldsList.length > 0 ? (
                            <div className="space-y-3 pt-1">
                                {customFieldsList.map((field, idx) => (
                                    <div key={field.key || idx} className="text-sm">
                                        <p className="text-xs text-slate-400">
                                            {field.name || field.key}
                                        </p>
                                        <p className="font-medium text-slate-700">
                                            {typeof field.value === "boolean"
                                                ? field.value
                                                    ? "Yes"
                                                    : "No"
                                                : field.value || "—"}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-xs italic text-slate-400">
                                No custom facts added yet.
                            </p>
                        )}
                    </section>

                    {/* General Information */}
                    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
                        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                            Information
                        </h2>
                        <div className="text-sm">
                            <p className="text-xs text-slate-400">Destination ID</p>
                            <p className="font-medium text-slate-700">
                                {destination.id}
                            </p>
                        </div>
                        <div className="text-sm">
                            <p className="text-xs text-slate-400">Country</p>
                            <p className="font-medium text-slate-700">
                                {destination.country || "—"}
                            </p>
                        </div>
                    </section>
                </aside>
            </div>

            {/* Gallery */}
            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
                <div>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                        Destination Gallery
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                        {gallery.length} image(s)
                    </p>
                </div>

                {gallery.length > 0 ? (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                        {gallery.map((image, index) => (
                            <div
                                key={image.id || index}
                                className="overflow-hidden rounded-xl border border-slate-200"
                            >
                                <img
                                    src={image.url}
                                    alt={image.name || `Gallery image ${index + 1}`}
                                    className="h-36 w-full object-cover"
                                />
                                {image.name && (
                                    <p className="truncate px-3 py-2 text-xs text-slate-600">
                                        {image.name}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm italic text-slate-400">
                        No gallery images added.
                    </p>
                )}
            </section>
        </div>
    );
}