import { useEffect, useState } from "react";

function formatDateForInput(date) {
    if (!date) return "";

    return new Date(date)
        .toISOString()
        .split("T")[0];
}

export default function OfferForm({
    initialData = null,
    onSubmit,
    submitting = false,
    errors = {},
}) {
    const [formData, setFormData] = useState({
        name: "",
        code: "",
        discount_type: "percentage",
        discount_value: "",
        start_date: "",
        end_date: "",
        status: true,
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                name: initialData.name || "",
                code: initialData.code || "",
                discount_type:
                    initialData.discount_type || "percentage",
                discount_value:
                    initialData.discount_value ?? "",
                start_date: formatDateForInput(
                    initialData.start_date
                ),
                end_date: formatDateForInput(
                    initialData.end_date
                ),
                status:
                    initialData.status === undefined
                        ? true
                        : Boolean(initialData.status),
            });
        }
    }, [initialData]);

    function handleChange(event) {
        const { name, value, type, checked } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const payload = {
            name: formData.name.trim(),
            code: formData.code.trim().toUpperCase(),
            discount_type: formData.discount_type,
            discount_value: Number(formData.discount_value),
            start_date: formData.start_date || null,
            end_date: formData.end_date || null,
            status: formData.status,
        };

        await onSubmit(payload);
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6"
        >
            {/* Basic Information */}
            <div className="rounded-lg border bg-white p-6">
                <h2 className="mb-4 text-lg font-semibold text-gray-900">
                    Offer Information
                </h2>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {/* Name */}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Offer Name
                        </label>

                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Summer Sale"
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                        />

                        {errors.name && (
                            <p className="mt-1 text-sm text-red-600">
                                {Array.isArray(errors.name)
                                    ? errors.name[0]
                                    : errors.name}
                            </p>
                        )}
                    </div>

                    {/* Code */}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Offer Code
                        </label>

                        <input
                            type="text"
                            name="code"
                            value={formData.code}
                            onChange={handleChange}
                            placeholder="SUMMER25"
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm uppercase focus:border-blue-500 focus:outline-none"
                        />

                        {errors.code && (
                            <p className="mt-1 text-sm text-red-600">
                                {Array.isArray(errors.code)
                                    ? errors.code[0]
                                    : errors.code}
                            </p>
                        )}
                    </div>

                    {/* Discount Type */}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Discount Type
                        </label>

                        <select
                            name="discount_type"
                            value={formData.discount_type}
                            onChange={handleChange}
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                        >
                            <option value="percentage">
                                Percentage
                            </option>

                            <option value="fixed">
                                Fixed Amount
                            </option>
                        </select>

                        {errors.discount_type && (
                            <p className="mt-1 text-sm text-red-600">
                                {Array.isArray(errors.discount_type)
                                    ? errors.discount_type[0]
                                    : errors.discount_type}
                            </p>
                        )}
                    </div>

                    {/* Discount Value */}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Discount Value
                        </label>

                        <input
                            type="number"
                            name="discount_value"
                            value={formData.discount_value}
                            onChange={handleChange}
                            min="0"
                            step="0.01"
                            placeholder="10"
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                        />

                        <p className="mt-1 text-xs text-gray-500">
                            {formData.discount_type === "percentage"
                                ? "Enter a percentage between 0 and 100."
                                : "Enter the fixed discount amount."}
                        </p>

                        {errors.discount_value && (
                            <p className="mt-1 text-sm text-red-600">
                                {Array.isArray(errors.discount_value)
                                    ? errors.discount_value[0]
                                    : errors.discount_value}
                            </p>
                        )}
                    </div>

                    {/* Start Date */}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Start Date
                        </label>

                        <input
                            type="date"
                            name="start_date"
                            value={formData.start_date}
                            onChange={handleChange}
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                        />

                        {errors.start_date && (
                            <p className="mt-1 text-sm text-red-600">
                                {Array.isArray(errors.start_date)
                                    ? errors.start_date[0]
                                    : errors.start_date}
                            </p>
                        )}
                    </div>

                    {/* End Date */}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            End Date
                        </label>

                        <input
                            type="date"
                            name="end_date"
                            value={formData.end_date}
                            onChange={handleChange}
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                        />

                        {errors.end_date && (
                            <p className="mt-1 text-sm text-red-600">
                                {Array.isArray(errors.end_date)
                                    ? errors.end_date[0]
                                    : errors.end_date}
                            </p>
                        )}
                    </div>
                </div>

                {/* Status */}
                <div className="mt-5">
                    <label className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            name="status"
                            checked={formData.status}
                            onChange={handleChange}
                            className="h-4 w-4 rounded border-gray-300"
                        />

                        <span className="text-sm font-medium text-gray-700">
                            Active Offer
                        </span>
                    </label>
                </div>
            </div>

            {/* Form Errors */}
            {errors.general && (
                <div className="rounded-md bg-red-50 p-4 text-sm text-red-700">
                    {errors.general}
                </div>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-3">
                <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-md bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {submitting
                        ? "Saving..."
                        : initialData
                            ? "Update Offer"
                            : "Create Offer"}
                </button>
            </div>
        </form>
    );
}