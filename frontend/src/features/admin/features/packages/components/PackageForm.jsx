import { useEffect, useState } from "react";
import RichTextEditor from "../../../../../components/common/RichTextEditor";

export default function PackageForm({
    initialData = {},
    categories = [],
    destinations = [],
    onSubmit,
    submitting = false,
}) {
    const [formData, setFormData] = useState({
        category_id: initialData.category_id || "",
        title: initialData.title || "",
        slug: initialData.slug || "",
        short_description: initialData.short_description || "",
        description: initialData.description || "",
        duration_days: initialData.duration_days || "",
        duration_nights: initialData.duration_nights || "",
        difficulty: initialData.difficulty || "",
        group_type: initialData.group_type || "",
        featured: initialData.featured ?? false,
        status: initialData.status || "draft",
        destination_ids:
            initialData.destination_ids ||
            initialData.destinations?.map(
                (destination) => destination.id
            ) ||
            [],
    });

    const [error, setError] = useState("");

    /*
    |--------------------------------------------------------------------------
    | Update form field
    |--------------------------------------------------------------------------
    */
    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    /*
    |--------------------------------------------------------------------------
    | Generate slug
    |--------------------------------------------------------------------------
    */
    const generateSlug = () => {
        const slug = formData.title
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9\s-]/g, "")
            .replace(/\s+/g, "-")
            .replace(/-+/g, "-");

        setFormData((previous) => ({
            ...previous,
            slug,
        }));
    };

    /*
    |--------------------------------------------------------------------------
    | Destination selection
    |--------------------------------------------------------------------------
    */
    const handleDestinationChange = (destinationId) => {
        setFormData((previous) => {
            const alreadySelected =
                previous.destination_ids.includes(destinationId);

            return {
                ...previous,
                destination_ids: alreadySelected
                    ? previous.destination_ids.filter(
                          (id) => id !== destinationId
                      )
                    : [
                          ...previous.destination_ids,
                          destinationId,
                      ],
            };
        });
    };

    /*
    |--------------------------------------------------------------------------
    | Submit
    |--------------------------------------------------------------------------
    */
    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");

        if (!formData.category_id) {
            setError("Please select a category.");
            return;
        }

        if (!formData.title.trim()) {
            setError("Package title is required.");
            return;
        }

        if (!formData.slug.trim()) {
            setError("Package slug is required.");
            return;
        }

        if (!formData.duration_days) {
            setError("Duration in days is required.");
            return;
        }

        if (formData.duration_nights === "") {
            setError("Duration in nights is required.");
            return;
        }

        if (!formData.difficulty.trim()) {
            setError("Difficulty is required.");
            return;
        }

        if (!formData.group_type.trim()) {
            setError("Group type is required.");
            return;
        }

        try {
            await onSubmit({
                ...formData,
                category_id: Number(formData.category_id),
                duration_days: Number(formData.duration_days),
                duration_nights: Number(
                    formData.duration_nights
                ),
                destination_ids:
                    formData.destination_ids.map(Number),
            });
        } catch (err) {
            console.error("Package form error:", err);

            setError(
                err.response?.data?.message ||
                    "Failed to save package."
            );
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6"
        >
            {/* =========================================================
                ERROR
            ========================================================= */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* =========================================================
                BASIC INFORMATION
            ========================================================= */}
            <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

                <div className="mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Basic Information
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Enter the main information for this
                        tour package.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    {/* Title */}
                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Package Title
                        </label>

                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="e.g. Everest Base Camp Trek"
                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {/* Slug */}
                    <div>
                        <div className="mb-2 flex items-center justify-between">

                            <label className="block text-sm font-medium text-gray-700">
                                Slug
                            </label>

                            <button
                                type="button"
                                onClick={generateSlug}
                                className="text-xs font-medium text-blue-600 hover:text-blue-700"
                            >
                                Generate
                            </button>

                        </div>

                        <input
                            type="text"
                            name="slug"
                            value={formData.slug}
                            onChange={handleChange}
                            placeholder="everest-base-camp-trek"
                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {/* Category */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Category
                        </label>

                        <select
                            name="category_id"
                            value={formData.category_id}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >
                            <option value="">
                                Select category
                            </option>

                            {categories.map((category) => (
                                <option
                                    key={category.id}
                                    value={category.id}
                                >
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Short Description */}
                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Short Description
                        </label>

                        <textarea
                            name="short_description"
                            value={
                                formData.short_description
                            }
                            onChange={handleChange}
                            rows="3"
                            placeholder="A short summary of the package..."
                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                </div>

            </section>

            {/* =========================================================
                DESCRIPTION
            ========================================================= */}
            <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

                <div className="mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Package Description
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Write the detailed description of the
                        package.
                    </p>
                </div>

                <RichTextEditor
                    value={formData.description}
                    onChange={(value) =>
                        setFormData((previous) => ({
                            ...previous,
                            description: value,
                        }))
                    }
                />

            </section>

            {/* =========================================================
                TRIP DETAILS
            ========================================================= */}
            <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

                <div className="mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Trip Details
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Define the duration and type of the
                        package.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">

                    {/* Days */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Duration (Days)
                        </label>

                        <input
                            type="number"
                            name="duration_days"
                            min="1"
                            value={formData.duration_days}
                            onChange={handleChange}
                            placeholder="10"
                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {/* Nights */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Duration (Nights)
                        </label>

                        <input
                            type="number"
                            name="duration_nights"
                            min="0"
                            value={formData.duration_nights}
                            onChange={handleChange}
                            placeholder="9"
                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {/* Difficulty */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Difficulty
                        </label>

                        <select
                            name="difficulty"
                            value={formData.difficulty}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >
                            <option value="">
                                Select difficulty
                            </option>

                            <option value="Easy">
                                Easy
                            </option>

                            <option value="Moderate">
                                Moderate
                            </option>

                            <option value="Challenging">
                                Challenging
                            </option>

                            <option value="Strenuous">
                                Strenuous
                            </option>
                        </select>
                    </div>

                    {/* Group Type */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Group Type
                        </label>

                        <select
                            name="group_type"
                            value={formData.group_type}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >
                            <option value="">
                                Select group type
                            </option>

                            <option value="Private">
                                Private
                            </option>

                            <option value="Group">
                                Group
                            </option>

                            <option value="Private & Group">
                                Private & Group
                            </option>
                        </select>
                    </div>

                </div>

            </section>

            {/* =========================================================
                DESTINATIONS
            ========================================================= */}
            <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

                <div className="mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Destinations
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Select the destinations included in this
                        package.
                    </p>
                </div>

                {destinations.length === 0 ? (
                    <p className="text-sm text-gray-500">
                        No destinations available.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">

                        {destinations.map((destination) => {

                            const selected =
                                formData.destination_ids.includes(
                                    destination.id
                                );

                            return (
                                <label
                                    key={destination.id}
                                    className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition ${
                                        selected
                                            ? "border-blue-500 bg-blue-50"
                                            : "border-gray-200 hover:bg-gray-50"
                                    }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={selected}
                                        onChange={() =>
                                            handleDestinationChange(
                                                destination.id
                                            )
                                        }
                                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                    />

                                    <div>
                                        <div className="text-sm font-medium text-gray-900">
                                            {
                                                destination.name
                                            }
                                        </div>

                                        {destination.country && (
                                            <div className="text-xs text-gray-500">
                                                {
                                                    destination.country
                                                }
                                            </div>
                                        )}
                                    </div>

                                </label>
                            );
                        })}

                    </div>
                )}

            </section>

            {/* =========================================================
                PUBLISHING
            ========================================================= */}
            <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

                <div className="mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Publishing
                    </h2>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    {/* Status */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Status
                        </label>

                        <select
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >
                            <option value="draft">
                                Draft
                            </option>

                            <option value="active">
                                Active
                            </option>

                            <option value="archived">
                                Archived
                            </option>
                        </select>
                    </div>

                    {/* Featured */}
                    <div className="flex items-center">

                        <label className="flex cursor-pointer items-center gap-3">

                            <input
                                type="checkbox"
                                name="featured"
                                checked={formData.featured}
                                onChange={handleChange}
                                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />

                            <span>
                                <span className="block text-sm font-medium text-gray-900">
                                    Featured Package
                                </span>

                                <span className="block text-xs text-gray-500">
                                    Show this package as a featured
                                    package.
                                </span>
                            </span>

                        </label>

                    </div>

                </div>

            </section>

            {/* =========================================================
                ACTIONS
            ========================================================= */}
            <div className="flex justify-end gap-3">

                <button
                    type="button"
                    className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {submitting
                        ? "Saving..."
                        : "Create Package"}
                </button>

            </div>

        </form>
    );
}