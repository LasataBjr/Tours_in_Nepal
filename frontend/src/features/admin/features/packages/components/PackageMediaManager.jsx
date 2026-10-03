import { useState } from "react";

import { uploadPackageMedia } from "../services/packageMediaService";

export default function PackageMediaManager({
    featuredMediaId,
    galleryMediaIds = [],
    onChange,
}) {
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");

    const [media, setMedia] = useState([]);

    /*
     * Handle image selection
     */
    async function handleFileChange(event) {
        const files = Array.from(event.target.files || []);

        if (files.length === 0) {
            return;
        }

        setError("");
        setUploading(true);

        try {
            const uploadedMedia = [];

            for (const file of files) {
                if (!file.type.startsWith("image/")) {
                    continue;
                }

                const response = await uploadPackageMedia(file);

                const uploaded =
                    response.data ||
                    response.media ||
                    response;

                uploadedMedia.push({
                    id: uploaded.id,
                    url: uploaded.url,
                    alt_text: uploaded.alt_text || "",
                    caption: uploaded.caption || "",
                });
            }

            const updatedMedia = [...media, ...uploadedMedia];

            setMedia(updatedMedia);

            /*
             * If there is no featured image yet,
             * automatically make the first uploaded image
             * the featured image.
             */
            let newFeaturedId = featuredMediaId;

            if (!newFeaturedId && updatedMedia.length > 0) {
                newFeaturedId = updatedMedia[0].id;
            }

            /*
             * All other images become gallery images.
             */
            const newGalleryIds = updatedMedia
                .filter((item) => item.id !== newFeaturedId)
                .map((item) => item.id);

            onChange({
                featured_media_id: newFeaturedId,
                gallery_media_ids: newGalleryIds,
            });
        } catch (err) {
            console.error("Media upload error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to upload one or more images."
            );
        } finally {
            setUploading(false);

            /*
             * Reset input so selecting the same file again
             * will trigger onChange.
             */
            event.target.value = "";
        }
    }

    /*
     * Select an image as the featured image.
     */
    function handleSetFeatured(id) {
        const newGalleryIds = media
            .filter((item) => item.id !== id)
            .map((item) => item.id);

        onChange({
            featured_media_id: id,
            gallery_media_ids: newGalleryIds,
        });
    }

    /*
     * Remove an image from the current selection.
     */
    function handleRemove(id) {
        const updatedMedia = media.filter(
            (item) => item.id !== id
        );

        setMedia(updatedMedia);

        let newFeaturedId = featuredMediaId;

        /*
         * If the removed image was featured,
         * make the first remaining image featured.
         */
        if (id === featuredMediaId) {
            newFeaturedId =
                updatedMedia.length > 0
                    ? updatedMedia[0].id
                    : null;
        }

        const newGalleryIds = updatedMedia
            .filter((item) => item.id !== newFeaturedId)
            .map((item) => item.id);

        onChange({
            featured_media_id: newFeaturedId,
            gallery_media_ids: newGalleryIds,
        });
    }

    return (
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

            {/* Header */}
            <div className="mb-5">
                <h2 className="text-lg font-semibold text-gray-900">
                    Package Media
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Upload a cover image and gallery images for this package.
                </p>
            </div>

            {/* Upload */}
            <div className="mb-6">
                <label
                    htmlFor="package-media-upload"
                    className="inline-flex cursor-pointer items-center rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
                >
                    {uploading ? "Uploading..." : "Upload Images"}
                </label>

                <input
                    id="package-media-upload"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileChange}
                    disabled={uploading}
                    className="hidden"
                />

                <p className="mt-2 text-xs text-gray-500">
                    You can select multiple images at once.
                </p>
            </div>

            {/* Error */}
            {error && (
                <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Empty state */}
            {media.length === 0 ? (
                <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
                    <p className="text-sm text-gray-500">
                        No images uploaded yet.
                    </p>
                </div>
            ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {media.map((item) => {
                        const isFeatured =
                            item.id === featuredMediaId;

                        return (
                            <div
                                key={item.id}
                                className={`overflow-hidden rounded-lg border ${
                                    isFeatured
                                        ? "border-blue-500 ring-2 ring-blue-100"
                                        : "border-gray-200"
                                }`}
                            >
                                {/* Image */}
                                <div className="relative aspect-video bg-gray-100">
                                    <img
                                        src={item.url}
                                        alt={item.alt_text || "Package image"}
                                        className="h-full w-full object-cover"
                                    />

                                    {isFeatured && (
                                        <span className="absolute left-2 top-2 rounded-full bg-blue-600 px-3 py-1 text-xs font-medium text-white">
                                            Featured
                                        </span>
                                    )}
                                </div>

                                {/* Actions */}
                                <div className="p-3">

                                    {!isFeatured && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleSetFeatured(item.id)
                                            }
                                            className="mb-2 w-full rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
                                        >
                                            Set as Featured
                                        </button>
                                    )}

                                    {isFeatured && (
                                        <div className="mb-2 rounded-lg bg-blue-50 px-3 py-2 text-center text-sm font-medium text-blue-700">
                                            Featured / Cover Image
                                        </div>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleRemove(item.id)
                                        }
                                        className="w-full rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                                    >
                                        Remove
                                    </button>

                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

        </div>
    );
}