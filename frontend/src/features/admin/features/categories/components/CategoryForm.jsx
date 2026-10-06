import { useState } from "react";
import { FiSave } from "react-icons/fi";

export default function CategoryForm({
    initialData = {},
    onSubmit,
    loading = false,
    submitLabel = "Save Category",
}) {
    const [formData, setFormData] = useState({
        name: initialData.name || "",
        slug: initialData.slug || "",
        description: initialData.description || "",
        status: initialData.status ?? true,
    });

    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleNameChange = (e) => {
        const value = e.target.value;

        setFormData((previous) => ({
            ...previous,
            name: value,
            slug:
                previous.slug === "" ||
                previous.slug === slugify(previous.name)
                    ? slugify(value)
                    : previous.slug,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        if (!formData.name.trim()) {
            setError("Category name is required.");
            return;
        }

        if (!formData.slug.trim()) {
            setError("Category slug is required.");
            return;
        }

        try {
            await onSubmit({
                name: formData.name.trim(),
                slug: formData.slug.trim(),
                description: formData.description.trim() || null,
                status: formData.status,
            });
        } catch (err) {
            const validationErrors = err?.response?.data?.errors;

            if (validationErrors) {
                const firstError = Object.values(validationErrors)?.[0]?.[0];

                setError(firstError || "Please check the form fields.");
            } else {
                setError(
                    err?.response?.data?.message ||
                        "Something went wrong. Please try again."
                );
            }
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-6">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Category Information
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Add the basic information for this tour category.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {/* Name */}
                    <div>
                        <label
                            htmlFor="name"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Category Name
                        </label>

                        <input
                            id="name"
                            name="name"
                            type="text"
                            value={formData.name}
                            onChange={handleNameChange}
                            placeholder="e.g. Nepal Tours"
                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            required
                        />
                    </div>

                    {/* Slug */}
                    <div>
                        <label
                            htmlFor="slug"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Slug
                        </label>

                        <input
                            id="slug"
                            name="slug"
                            type="text"
                            value={formData.slug}
                            onChange={handleChange}
                            placeholder="nepal-tours"
                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            required
                        />

                        <p className="mt-1.5 text-xs text-slate-500">
                            Used in URLs and must be unique.
                        </p>
                    </div>

                    {/* Description */}
                    <div className="md:col-span-2">
                        <label
                            htmlFor="description"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Description
                        </label>

                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={5}
                            placeholder="Describe this tour category..."
                            className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {/* Status */}
                    <div className="md:col-span-2">
                        <label className="flex cursor-pointer items-center gap-3">
                            <input
                                type="checkbox"
                                name="status"
                                checked={formData.status}
                                onChange={handleChange}
                                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            />

                            <span>
                                <span className="block text-sm font-medium text-slate-700">
                                    Active Category
                                </span>

                                <span className="block text-xs text-slate-500">
                                    Active categories can be used for tour
                                    packages.
                                </span>
                            </span>
                        </label>
                    </div>
                </div>
            </div>

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <FiSave size={17} />

                    {loading ? "Saving..." : submitLabel}
                </button>
            </div>
        </form>
    );
}

function slugify(value) {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
}