import { useEffect, useState } from "react";
import {
    FiSave,
    FiArrowLeft,
    FiImage,
    FiUpload,
    FiX,
} from "react-icons/fi";
import RichTextEditor from "../../../../../components/common/RichTextEditor";
import { useNavigate } from "react-router-dom";
import { uploadMedia } from "../services/destinationMediaService";

export default function DestinationForm({
    initialData = {},
    onSubmit,
    loading = false,
    isEdit = false,
}) {
    const navigate = useNavigate();

    // Support the existing destination response and media.cover/gallery.
    const initialCover =
        initialData.featured_media_url ||
        initialData.banner?.url ||
        initialData.media?.cover?.url ||
        "";

    const initialGallery =
        initialData.gallery ||
        initialData.media?.gallery ||
        [];

    const [formData, setFormData] = useState({
        name: initialData.name || "",
        slug: initialData.slug || "",
        country: initialData.country || "",
        description: initialData.description || "",
        status: initialData.status ?? true,
        is_popular: initialData.is_popular ?? false, // <-- Added is_popular state
        featured_media_id:
            initialData.featured_media_id ||
            initialData.media?.cover?.id ||
            "",
        gallery_media_ids: initialGallery
            .map((item) => item.id)
            .filter(Boolean),
    });

    const [slugManuallyEdited, setSlugManuallyEdited] =
        useState(Boolean(initialData.slug));

    const [imagePreview, setImagePreview] = useState(initialCover);
    const [galleryPreviews, setGalleryPreviews] =
        useState(initialGallery.map((item) => ({
            id: item.id,
            url: item.url,
            name: item.name || "Gallery image",
        })));

    const [uploadingBanner, setUploadingBanner] = useState(false);
    const [uploadingGallery, setUploadingGallery] = useState(false);
    const [uploadError, setUploadError] = useState("");
    const [galleryError, setGalleryError] = useState("");

    useEffect(() => {
        if (!slugManuallyEdited && formData.name) {
            const generatedSlug = formData.name
                .toLowerCase()
                .trim()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-+|-+$/g, "");

            setFormData((prev) => ({
                ...prev,
                slug: generatedSlug,
            }));
        }
    }, [formData.name, slugManuallyEdited]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const getMediaRecord = (response) => {
        const result = response?.data ?? response;
        return result?.data ?? result;
    };

    const validateImage = (file) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            return "Please select a JPG, PNG, or WebP image.";
        }

        return "";
    };

    const handleBannerChange = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";

        if (!file) return;

        const validationError = validateImage(file);
        if (validationError) {
            setUploadError(validationError);
            return;
        }

        setUploadError("");
        setUploadingBanner(true);

        const localUrl = URL.createObjectURL(file);
        setImagePreview(localUrl);

        try {
            const response = await uploadMedia(file);
            const media = getMediaRecord(response);

            if (!media?.id) {
                throw new Error("Upload response did not contain a media ID.");
            }

            setFormData((prev) => ({
                ...prev,
                featured_media_id: media.id,
            }));

            if (media.url || media.file_path) {
                setImagePreview(media.url || media.file_path);
            }
        } catch (error) {
            console.error("Banner upload failed:", error);
            setUploadError(
                "Banner upload failed. Please try again."
            );
            setImagePreview("");
            setFormData((prev) => ({
                ...prev,
                featured_media_id: "",
            }));
        } finally {
            setUploadingBanner(false);
        }
    };

    const handleRemoveBanner = () => {
        setImagePreview("");
        setFormData((prev) => ({
            ...prev,
            featured_media_id: "",
        }));
        setUploadError("");
    };

    const handleGalleryChange = async (e) => {
        const files = Array.from(e.target.files || []);
        e.target.value = "";

        if (!files.length) return;

        const invalidFile = files.find((file) => validateImage(file));
        if (invalidFile) {
            setGalleryError(
                `${invalidFile.name}: ${validateImage(invalidFile)}`
            );
            return;
        }

        setGalleryError("");
        setUploadingGallery(true);

        try {
            for (const file of files) {
                const localUrl = URL.createObjectURL(file);

                setGalleryPreviews((prev) => [
                    ...prev,
                    {
                        tempId: `${Date.now()}-${file.name}`,
                        url: localUrl,
                        name: file.name,
                        uploading: true,
                    },
                ]);

                try {
                    const response = await uploadMedia(file);
                    const media = getMediaRecord(response);

                    if (!media?.id) {
                        throw new Error("Upload response did not contain a media ID.");
                    }

                    setFormData((prev) => ({
                        ...prev,
                        gallery_media_ids: [
                            ...prev.gallery_media_ids,
                            media.id,
                        ],
                    }));

                    setGalleryPreviews((prev) =>
                        prev.map((item) =>
                            item.tempId &&
                            item.name === file.name &&
                            item.uploading
                                ? {
                                    id: media.id,
                                    url: media.url || media.file_path || localUrl,
                                    name: file.name,
                                }
                                : item
                        )
                    );
                } catch (error) {
                    console.error("Gallery upload failed:", error);
                    setGalleryError(
                        `Could not upload ${file.name}. You can try adding it again.`
                    );

                    setGalleryPreviews((prev) =>
                        prev.filter(
                            (item) =>
                                !(item.tempId &&
                                  item.name === file.name &&
                                  item.uploading)
                        )
                    );
                }
            }
        } finally {
            setUploadingGallery(false);
        }
    };

    const handleRemoveGalleryImage = (index) => {
        const image = galleryPreviews[index];

        setGalleryPreviews((prev) =>
            prev.filter((_, i) => i !== index)
        );

        if (image?.id) {
            setFormData((prev) => ({
                ...prev,
                gallery_media_ids:
                    prev.gallery_media_ids.filter(
                        (id) => Number(id) !== Number(image.id)
                    ),
            }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        onSubmit({
            ...formData,
            status: formData.status === true ||
                formData.status === "true",
            is_popular: Boolean(formData.is_popular), // Ensure boolean conversion
            featured_media_id:
                formData.featured_media_id || null,
            gallery_media_ids: formData.gallery_media_ids,
        });
    };

    const inputClass =
        "w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none";

    const labelClass =
        "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600";

    const cardClass =
        "space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs";

    return (
        <form
            onSubmit={handleSubmit}
            className="mx-auto max-w-5xl space-y-8 pb-12"
        >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-5">
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-100"
                        aria-label="Go back"
                    >
                        <FiArrowLeft className="h-5 w-5" />
                    </button>

                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            {isEdit
                                ? "Edit Destination"
                                : "Create New Destination"}
                        </h1>
                        <p className="text-sm text-slate-500">
                            Manage destination details and images
                            for your Nepal travel portal.
                        </p>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={
                        loading ||
                        uploadingBanner ||
                        uploadingGallery
                    }
                    className="flex shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500 disabled:opacity-50"
                >
                    <FiSave className="h-4 w-4" />
                    {loading
                        ? "Saving..."
                        : isEdit
                            ? "Update Destination"
                            : "Save Destination"}
                </button>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                {/* Main column */}
                <div className="space-y-6 lg:col-span-2">
                    {/* Destination details */}
                    <section className={cardClass}>
                        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                            Destination Details
                        </h2>

                        <div>
                            <label className={labelClass}>
                                Destination Name *
                            </label>
                            <input
                                type="text"
                                name="name"
                                required
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="e.g., Kathmandu Valley"
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Slug *
                            </label>
                            <input
                                type="text"
                                name="slug"
                                required
                                value={formData.slug}
                                onChange={(e) => {
                                    setSlugManuallyEdited(true);
                                    handleChange(e);
                                }}
                                placeholder="kathmandu-valley"
                                className={`${inputClass} bg-slate-50 font-mono text-xs`}
                            />
                            <p className="mt-1 text-xs text-slate-400">
                                Used in the destination URL.
                            </p>
                        </div>

                        <div>
                            <label className={labelClass}>
                                Country *
                            </label>
                            <input
                                type="text"
                                name="country"
                                required
                                value={formData.country}
                                onChange={handleChange}
                                placeholder="e.g., Nepal"
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Destination Description
                            </label>

                            <RichTextEditor
                                value={formData.description}
                                onChange={(content) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        description: content,
                                    }))
                                }
                            />
                        </div>
                    </section>

                    {/* Gallery */}
                    <section className={cardClass}>
                        <div>
                            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                                Destination Gallery
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Upload multiple photos to showcase
                                this destination.
                            </p>
                        </div>

                        <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                            <FiImage className="h-4 w-4 text-emerald-600" />
                            Add Gallery Photos
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                multiple
                                disabled={uploadingGallery}
                                onChange={handleGalleryChange}
                                className="hidden"
                            />
                        </label>

                        {uploadingGallery && (
                            <p className="text-xs text-slate-500">
                                Uploading gallery images...
                            </p>
                        )}

                        {galleryError && (
                            <p className="text-xs text-rose-600">
                                {galleryError}
                            </p>
                        )}

                        {galleryPreviews.length > 0 ? (
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                                {galleryPreviews.map((image, index) => (
                                    <div
                                        key={image.id || image.tempId || index}
                                        className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                                    >
                                        <img
                                            src={image.url}
                                            alt={image.name || `Gallery ${index + 1}`}
                                            className="h-32 w-full object-cover"
                                        />

                                        <div className="flex items-center justify-between gap-2 p-2">
                                            <span className="truncate text-xs text-slate-600">
                                                {image.name}
                                            </span>
                                            {image.uploading && (
                                                <span className="text-[10px] text-amber-600">
                                                    Uploading
                                                </span>
                                            )}
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleRemoveGalleryImage(index)
                                            }
                                            disabled={image.uploading}
                                            aria-label="Remove gallery image"
                                            className="absolute right-2 top-2 rounded-lg bg-rose-600 p-1.5 text-white opacity-90 transition hover:bg-rose-500 disabled:opacity-40"
                                        >
                                            <FiX className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 px-4 py-10 text-center">
                                <FiImage className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                                <p className="text-sm text-slate-500">
                                    No gallery images added yet.
                                </p>
                            </div>
                        )}
                    </section>
                </div>

                {/* Sidebar */}
                <aside className="space-y-6">
                    {/* Publishing */}
                    <section className={cardClass}>
                        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                            Publishing
                        </h2>

                        <div>
                            <label className={labelClass}>
                                Status
                            </label>
                            <select
                                name="status"
                                value={String(formData.status)}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        status: e.target.value === "true",
                                    }))
                                }
                                className={inputClass}
                            >
                                <option value="true">Active</option>
                                <option value="false">Inactive</option>
                            </select>
                        </div>

                        {/* Is Popular Checkbox Toggle */}
                        <div className="pt-2 border-t border-slate-100">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="is_popular"
                                    checked={Boolean(formData.is_popular)}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            is_popular: e.target.checked,
                                        }))
                                    }
                                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                />
                                <span className="text-xs font-semibold text-slate-700">
                                    Mark as Popular Destination (Featured on Homepage)
                                </span>
                            </label>
                        </div>
                    </section>

                    {/* Banner */}
                    <section className={cardClass}>
                        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                            Banner / Hero Image
                        </h2>

                        {imagePreview ? (
                            <div className="group relative overflow-hidden rounded-xl border border-slate-200">
                                <img
                                    src={imagePreview}
                                    alt="Destination banner preview"
                                    className="h-44 w-full object-cover"
                                />

                                <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/40 opacity-0 transition group-hover:opacity-100">
                                    <label className="cursor-pointer rounded-lg bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100">
                                        Replace
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={handleBannerChange}
                                            disabled={uploadingBanner}
                                            className="hidden"
                                        />
                                    </label>
                                    <button
                                        type="button"
                                        onClick={handleRemoveBanner}
                                        className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-500"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 p-8 text-center transition hover:border-emerald-500">
                                <FiUpload className="mb-2 h-8 w-8 text-slate-400" />
                                <span className="text-xs font-semibold text-slate-700">
                                    {uploadingBanner
                                        ? "Uploading..."
                                        : "Click to upload banner"}
                                </span>
                                <span className="mt-1 text-[11px] text-slate-400">
                                    JPG, PNG, WebP
                                </span>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleBannerChange}
                                    disabled={uploadingBanner}
                                    className="hidden"
                                />
                            </label>
                        )}

                        {uploadError && (
                            <p className="text-xs text-rose-600">
                                {uploadError}
                            </p>
                        )}

                        {formData.featured_media_id && (
                            <p className="text-[11px] text-slate-400">
                                Media ID:{" "}
                                <span className="font-mono">
                                    {formData.featured_media_id}
                                </span>
                            </p>
                        )}
                    </section>
                </aside>
            </div>
        </form>
    );
}