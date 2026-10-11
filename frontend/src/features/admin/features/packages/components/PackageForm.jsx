import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import RichTextEditor from "../../../../../components/common/RichTextEditor";

export default function PackageForm({
    formData,
    setFormData,
    errors,
    setErrors,
    categories = [],
    destinations = [],
    submitting = false,
}) {
    const navigate = useNavigate();

    /*
    |--------------------------------------------------------------------------
    | Handle Input Change
    |--------------------------------------------------------------------------
    */

    function handleChange(event) {
        const { name, value, type, checked } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
        }));

        if (errors[name]) {
            setErrors((previous) => ({
                ...previous,
                [name]: "",
            }));
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Handle Description Change
    |--------------------------------------------------------------------------
    */

    function handleDescriptionChange(value) {
        setFormData((previous) => ({
            ...previous,
            description: value,
        }));

        if (errors.description) {
            setErrors((previous) => ({
                ...previous,
                description: "",
            }));
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Generate Slug
    |--------------------------------------------------------------------------
    */

    function generateSlug(value) {
        return value
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9\s-]/g, "")
            .replace(/\s+/g, "-")
            .replace(/-+/g, "-");
    }

    function handleTitleChange(event) {
        const value = event.target.value;

        setFormData((previous) => ({
            ...previous,
            title: value,
            slug: previous.slug || generateSlug(value),
        }));

        if (errors.title) {
            setErrors((previous) => ({
                ...previous,
                title: "",
            }));
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Destination Selection
    |--------------------------------------------------------------------------
    */

    function handleDestinationChange(destinationId) {
        setFormData((previous) => {
            const currentIds = previous.destination_ids || [];

            const exists = currentIds.includes(destinationId);

            const updatedIds = exists
                ? currentIds.filter((id) => id !== destinationId)
                : [...currentIds, destinationId];

            return {
                ...previous,
                destination_ids: updatedIds,
            };
        });

        if (errors.destination_ids) {
            setErrors((previous) => ({
                ...previous,
                destination_ids: "",
            }));
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Initial Data
    |--------------------------------------------------------------------------
    */

    useEffect(() => {
        if (!formData) {
            return;
        }

        if (!Array.isArray(formData.destination_ids)) {
            setFormData((previous) => ({
                ...previous,
                destination_ids: [],
            }));
        }
    }, [formData, setFormData]);

    return (
        <>
            {/* =========================================================
                Basic Information
            ========================================================= */}

            <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Basic Information
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Enter the main information about this tour package.
                    </p>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    {/* Category */}

                    <div>
                        <label
                            htmlFor="category_id"
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            Category
                        </label>

                        <select
                            id="category_id"
                            name="category_id"
                            value={formData.category_id}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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

                        {errors.category_id && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.category_id}
                            </p>
                        )}
                    </div>

                    {/* Title */}

                    <div>
                        <label
                            htmlFor="title"
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            Package Title
                        </label>

                        <input
                            id="title"
                            name="title"
                            type="text"
                            value={formData.title}
                            onChange={handleTitleChange}
                            placeholder="e.g. Everest Base Camp Trek"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                        {errors.title && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.title}
                            </p>
                        )}
                    </div>

                    {/* Slug */}

                    <div className="md:col-span-2">
                        <label
                            htmlFor="slug"
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            Slug
                        </label>

                        <input
                            id="slug"
                            name="slug"
                            type="text"
                            value={formData.slug}
                            onChange={handleChange}
                            placeholder="everest-base-camp-trek"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                        <p className="mt-1 text-xs text-gray-500">
                            Used in the package URL.
                        </p>

                        {errors.slug && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.slug}
                            </p>
                        )}
                    </div>

                    {/* Short Description */}

                    <div className="md:col-span-2">
                        <label
                            htmlFor="short_description"
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            Short Description
                        </label>

                        <textarea
                            id="short_description"
                            name="short_description"
                            rows={3}
                            value={formData.short_description}
                            onChange={handleChange}
                            placeholder="Short description displayed on package cards."
                            className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                        {errors.short_description && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.short_description}
                            </p>
                        )}
                    </div>

                    {/* Description */}

                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Full Description
                        </label>

                        <RichTextEditor
                            value={formData.description}
                            onChange={handleDescriptionChange}
                        />

                        {errors.description && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.description}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* =========================================================
                Trip Details
            ========================================================= */}

            <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Trip Details
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Define the duration and travel characteristics of
                        this package.
                    </p>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {/* Duration Days */}

                    <div>
                        <label
                            htmlFor="duration_days"
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            Duration Days
                        </label>

                        <input
                            id="duration_days"
                            name="duration_days"
                            type="number"
                            min="1"
                            value={formData.duration_days}
                            onChange={handleChange}
                            placeholder="14"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                        {errors.duration_days && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.duration_days}
                            </p>
                        )}
                    </div>

                    {/* Duration Nights */}

                    <div>
                        <label
                            htmlFor="duration_nights"
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            Duration Nights
                        </label>

                        <input
                            id="duration_nights"
                            name="duration_nights"
                            type="number"
                            min="0"
                            value={formData.duration_nights}
                            onChange={handleChange}
                            placeholder="13"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                        {errors.duration_nights && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.duration_nights}
                            </p>
                        )}
                    </div>

                    {/* Difficulty

                    <div>
                        <label
                            htmlFor="difficulty"
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            Difficulty
                        </label>

                        <select
                            id="difficulty"
                            name="difficulty"
                            value={formData.difficulty}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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

                            <option value="Difficult">
                                Difficult
                            </option>
                        </select>

                        {errors.difficulty && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.difficulty}
                            </p>
                        )}
                    </div> */}

                    {/* Group Type */}

                    <div>
                        <label
                            htmlFor="group_type"
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            Group Type
                        </label>

                        <select
                            id="group_type"
                            name="group_type"
                            value={formData.group_type}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >
                            <option value="">
                                Select group type
                            </option>

                            <option value="Group">
                                Group
                            </option>

                            <option value="Private">
                                Private
                            </option>

                            <option value="Group & Private">
                                Group & Private
                            </option>
                        </select>

                        {errors.group_type && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.group_type}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* =========================================================
                Destinations
            ========================================================= */}

            <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Destinations
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Select the destinations included in this package.
                    </p>
                </div>

                {destinations.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center">
                        <p className="text-sm text-gray-500">
                            No destinations available.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {destinations.map((destination) => {
                            const selected =
                                formData.destination_ids?.includes(
                                    destination.id
                                );

                            return (
                                <label
                                    key={destination.id}
                                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition ${
                                        selected
                                            ? "border-blue-500 bg-blue-50"
                                            : "border-gray-200 hover:border-gray-300"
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
                                        className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                    />

                                    <div>
                                        <p className="text-sm font-medium text-gray-900">
                                            {destination.name}
                                        </p>

                                        {destination.country && (
                                            <p className="mt-1 text-xs text-gray-500">
                                                {destination.country}
                                            </p>
                                        )}
                                    </div>
                                </label>
                            );
                        })}
                    </div>
                )}

                {errors.destination_ids && (
                    <p className="mt-3 text-sm text-red-600">
                        {errors.destination_ids}
                    </p>
                )}
            </div>

            {/* =========================================================
                Publishing
            ========================================================= */}

            <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Publishing
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Control the visibility and featured status of this
                        package.
                    </p>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    {/* Status */}

                    <div>
                        <label
                            htmlFor="status"
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            Status
                        </label>

                        <select
                            id="status"
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >
                            <option value="active">
                                Active
                            </option>

                            <option value="draft">
                                Draft
                            </option>

                            <option value="inactive">
                                Inactive
                            </option>
                        </select>

                        {errors.status && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.status}
                            </p>
                        )}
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

                            <div>
                                <p className="text-sm font-medium text-gray-900">
                                    Featured Package
                                </p>

                                <p className="text-xs text-gray-500">
                                    Display this package in featured sections.
                                </p>
                            </div>
                        </label>
                    </div>
                </div>
            </div>
        </>
    );
}