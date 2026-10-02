import { useState, useEffect } from "react";
import RichTextEditor from "../../../../../components/common/RichTextEditor";
import { FiSave, FiArrowLeft, FiImage, FiUpload, FiX } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { getBlogCategories } from "../services/blogCategoryService";
import { uploadMedia } from "../services/blogMediaService"; // adjust import path as needed

export default function BlogForm({
    initialData = {},
    onSubmit,
    loading = false,
    isEdit = false,
}) {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: initialData.title || "",
        slug: initialData.slug || "",
        excerpt: initialData.excerpt || "",
        content: initialData.content || "",
        status: initialData.status || "draft",
        category_ids: initialData.categories ? initialData.categories.map((c) => c.id) : [],
        featured_media_id: initialData.featured_media_id || "",
        meta_title: initialData.meta_title || "",
        meta_description: initialData.meta_description || "",
    });

    const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
    const [availableCategories, setAvailableCategories] = useState([]);
    const [categoryError, setCategoryError] = useState("");
    const [categoriesLoading, setCategoriesLoading] = useState(true);

    // Upload & Preview states for Featured Image
    const [uploadingImage, setUploadingImage] = useState(false);
    const [imagePreview, setImagePreview] = useState(initialData.featured_media_url || ""); 
    const [uploadError, setUploadError] = useState("");

    // Auto-generate slug from title if not manually edited
    useEffect(() => {
        if (!slugManuallyEdited && formData.title) {
            const generatedSlug = formData.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-+|-+$/g, "");
            setFormData((prev) => ({ ...prev, slug: generatedSlug }));
        }
    }, [formData.title, slugManuallyEdited]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleCategoryToggle = (catId) => {
        setFormData((prev) => {
            const id = Number(catId);
            const exists = prev.category_ids.map(Number).includes(id);
            return {
                ...prev,
                category_ids: exists
                    ? prev.category_ids.map(Number).filter((item) => item !== id)
                    : [...prev.category_ids.map(Number), id],
            };
        });
    };

    // Handle Featured Image File Selection & Upload
    const handleFeaturedImageChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Frontend validation for file type and size (optional safeguard)
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            setUploadError("Please select a valid JPG, PNG, or WebP image.");
            return;
        }

        setUploadError("");
        setUploadingImage(true);

        // Instant local preview
        const localPreviewUrl = URL.createObjectURL(file);
        setImagePreview(localPreviewUrl);

        try {
            const response = await uploadMedia(file);
            // Assuming the media record returns { id, url } or similar format based on your Media resource
            const mediaRecord = response.data ?? response;
            
            setFormData((prev) => ({
                ...prev,
                featured_media_id: mediaRecord.id,
            }));
            
            // If API returns stored file URL, update preview with it
            if (mediaRecord.url || mediaRecord.file_path) {
                setImagePreview(mediaRecord.url || mediaRecord.file_path);
            }
        } catch (error) {
            console.error("Failed to upload featured image:", error);
            setUploadError("Image upload failed. Please try again.");
            setImagePreview("");
        } finally {
            setUploadingImage(false);
        }
    };

    const handleRemoveFeaturedImage = () => {
        setImagePreview("");
        setFormData((prev) => ({ ...prev, featured_media_id: "" }));
        setUploadError("");
    };

    // Fetch available categories on mount
    useEffect(() => {
        async function loadCategories() {
            try {
                setCategoriesLoading(true);
                setCategoryError("");
                const response = await getBlogCategories();
                const fetchedCategories = response.data ?? response;
                setAvailableCategories(Array.isArray(fetchedCategories) ? fetchedCategories : []);
            } catch (error) {
                console.error("Failed to load blog categories:", error);
                setCategoryError("Could not load blog categories.");
            } finally {
                setCategoriesLoading(false);
            }
        }
        loadCategories();
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8 max-w-5xl mx-auto pb-12">
            {/* Top Header Bar */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 transition"
                    >
                        <FiArrowLeft className="h-5 w-5" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            {isEdit ? "Edit Blog Post" : "Create New Blog Post"}
                        </h1>
                        <p className="text-sm text-slate-500">
                            Fill out the details below to publish content to your Nepal travel portal.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="submit"
                        disabled={loading || uploadingImage}
                        className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 transition disabled:opacity-50"
                    >
                        <FiSave className="h-4 w-4" />
                        {loading ? "Saving..." : isEdit ? "Update Post" : "Save Post"}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Main Info & Content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Title & Slug */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                                Blog Title <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="title"
                                required
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="e.g., Ultimate Guide to Annapurna Circuit Trek"
                                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                                Slug <span className="text-rose-500">*</span>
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
                                placeholder="ultimate-guide-to-annapurna-circuit"
                                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none font-mono text-xs"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                                Excerpt
                            </label>
                            <textarea
                                name="excerpt"
                                rows={3}
                                value={formData.excerpt}
                                onChange={handleChange}
                                placeholder="Write a brief summary for blog preview cards..."
                                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    {/* Rich Text Editor */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                            Blog Content <span className="text-rose-500">*</span>
                        </label>
                        <RichTextEditor
                            value={formData.content}
                            onChange={(htmlContent) =>
                                setFormData((prev) => ({ ...prev, content: htmlContent }))
                            }
                        />
                    </div>

                    {/* SEO & Meta Information */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                            Search Engine Optimization (SEO)
                        </h2>
                        
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                                Meta Title
                            </label>
                            <input
                                type="text"
                                name="meta_title"
                                value={formData.meta_title}
                                onChange={handleChange}
                                placeholder="Custom title for search engines (optional)"
                                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                                Meta Description
                            </label>
                            <textarea
                                name="meta_description"
                                rows={2}
                                value={formData.meta_description}
                                onChange={handleChange}
                                placeholder="Brief description for search result snippets (optional)"
                                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Right Column: Settings, Status, Categories & Featured Image */}
                <div className="space-y-6">
                    {/* Status & Actions */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                            Publishing
                        </h2>
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                                Status
                            </label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                            >
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                                <option value="archived">Archived</option>
                            </select>
                        </div>
                    </div>

                    {/* Categories Selection */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
                        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">
                            Categories
                        </h2>

                        {categoriesLoading && <p className="text-xs text-slate-400">Loading categories...</p>}
                        {categoryError && <p className="text-xs text-rose-600">{categoryError}</p>}
                        {!categoriesLoading && !categoryError && availableCategories.length === 0 && (
                            <p className="text-xs text-slate-400 italic">No categories found.</p>
                        )}

                        <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                            {availableCategories.map((category) => (
                                <label
                                    key={category.id}
                                    className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer hover:text-slate-900"
                                >
                                    <input
                                        type="checkbox"
                                        checked={formData.category_ids.map(Number).includes(Number(category.id))}
                                        onChange={() => handleCategoryToggle(category.id)}
                                        className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                                    />
                                    <span>{category.name}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Featured Image Direct Upload Section */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                            Featured Image
                        </h2>

                        {imagePreview ? (
                            <div className="relative rounded-xl overflow-hidden border border-slate-200 group">
                                <img
                                    src={imagePreview}
                                    alt="Featured Preview"
                                    className="w-full h-40 object-cover"
                                />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                                    <label className="cursor-pointer bg-white text-slate-800 text-xs font-semibold px-3 py-1.5 rounded-lg shadow hover:bg-slate-100 transition">
                                        Replace
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={handleFeaturedImageChange}
                                            className="hidden"
                                        />
                                    </label>
                                    <button
                                        type="button"
                                        onClick={handleRemoveFeaturedImage}
                                        className="bg-rose-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow hover:bg-rose-500 transition"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 cursor-pointer hover:border-emerald-500 transition bg-slate-50/50">
                                <FiUpload className="h-8 w-8 text-slate-400 mb-2" />
                                <span className="text-xs font-semibold text-slate-700">
                                    {uploadingImage ? "Uploading..." : "Click to upload image"}
                                </span>
                                <span className="text-[11px] text-slate-400 mt-1">JPG, PNG, WebP</span>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleFeaturedImageChange}
                                    disabled={uploadingImage}
                                    className="hidden"
                                />
                            </label>
                        )}

                        {uploadError && <p className="text-xs text-rose-600">{uploadError}</p>}
                        {formData.featured_media_id && (
                            <p className="text-[11px] text-slate-400">
                                Media ID attached: <span className="font-mono">{formData.featured_media_id}</span>
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </form>
    );
}