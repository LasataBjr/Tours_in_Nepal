import { useState } from "react";
import { createPackageCustomField } from "../services/packageCustomFieldService";

export default function CustomFieldBuilderModal({
    isOpen,
    onClose,
    onCreated,
}) {
    const [formData, setFormData] = useState({
        name: "",
        key: "",
        field_type: "text",
        entity_type: "package", // Automatically locked to package for this context
        description: "",
        default_value: "",
        options: "", // Used for select dropdowns
        repeater_defaults: "", // Used for repeater initial items (comma-separated)
        is_required: false,
        is_active: true,
        sort_order: 0,
    });

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    if (!isOpen) return null;

    function handleChange(e) {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    }

    function generateKey(str) {
        return str
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, "")
            .replace(/[\s_-]+/g, "_");
    }

    async function handleSave() {
        setError("");

        try {
            setSubmitting(true);

            // Format select options or repeater defaults into arrays before sending
            let formattedOptions = null;
            if (formData.field_type === "select") {
                formattedOptions = formData.options
                    .split(",")
                    .map((o) => o.trim())
                    .filter(Boolean);
            } else if (formData.field_type === "repeater") {
                formattedOptions = formData.repeater_defaults
                    .split(",")
                    .map((o) => o.trim())
                    .filter(Boolean);
            }

            const payload = {
                ...formData,
                key: formData.key || generateKey(formData.name),
                options: formattedOptions,
            };

            await createPackageCustomField(payload);

            if (onCreated) {
                onCreated();
            }

            onClose();
        } catch (err) {
            console.error("Create custom field error:", err);
            setError(
                err.response?.data?.message || "Failed to create custom field."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-xs p-4">
            <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
                <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                    <h3 className="text-sm font-bold tracking-wider text-gray-900 uppercase">
                        Add New Custom Field
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 text-sm font-bold"
                    >
                        ✕
                    </button>
                </div>

                {error && (
                    <div className="mx-6 mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                        {error}
                    </div>
                )}

                <div className="p-6 space-y-4 overflow-y-auto flex-1">
                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                            Field Label <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="name"
                            required
                            placeholder="e.g., Meal Plan Included or Tour Highlights"
                            value={formData.name}
                            onChange={(e) => {
                                handleChange(e);
                                if (!formData.key || formData.key === generateKey(formData.name)) {
                                    setFormData((prev) => ({
                                        ...prev,
                                        name: e.target.value,
                                        key: generateKey(e.target.value),
                                    }));
                                }
                            }}
                            className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                            Field Key (Database Identifier) <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="key"
                            required
                            placeholder="e.g., meal_plan"
                            value={formData.key}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs font-mono text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                                Field Type <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="field_type"
                                value={formData.field_type}
                                onChange={handleChange}
                                className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                            >
                                <option value="text">Text Input</option>
                                <option value="textarea">Text Area</option>
                                <option value="richtext">Rich Text Editor</option>
                                <option value="number">Number</option>
                                <option value="boolean">Checkbox (Yes/No)</option>
                                <option value="select">Dropdown Select</option>
                                <option value="date">Date Picker</option>
                                <option value="repeater">Repeater (List of Items)</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                                Entity Type
                            </label>
                            <input
                                type="text"
                                disabled
                                value="package"
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-500 cursor-not-allowed"
                            />
                        </div>
                    </div>

                    {/* Conditional Input: Appears ONLY when 'select' is chosen */}
                    {formData.field_type === "select" && (
                        <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 space-y-1">
                            <label className="block text-xs font-bold text-blue-900 uppercase">
                                Dropdown Options (Comma separated) <span className="text-red-500">*</span>
                            </label>
                            <p className="text-[11px] text-blue-600">
                                Enter the options users can pick from, separated by commas.
                            </p>
                            <input
                                type="text"
                                name="options"
                                placeholder="Breakfast Only, All Meals, No Meals"
                                value={formData.options}
                                onChange={handleChange}
                                className="w-full mt-2 rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                            />
                        </div>
                    )}

                    {/* Conditional Input: Appears ONLY when 'repeater' is chosen */}
                    {formData.field_type === "repeater" && (
                        <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 space-y-1">
                            <label className="block text-xs font-bold text-blue-900 uppercase">
                                Default List Items (Optional, Comma separated)
                            </label>
                            <p className="text-[11px] text-blue-600">
                                Pre-populate initial items for this list when creating a new package.
                            </p>
                            <input
                                type="text"
                                name="repeater_defaults"
                                placeholder="Item 1, Item 2, Item 3"
                                value={formData.repeater_defaults}
                                onChange={handleChange}
                                className="w-full mt-2 rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                            />
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                            Sort Order
                        </label>
                        <input
                            type="number"
                            name="sort_order"
                            value={formData.sort_order}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                            Description / Help Text
                        </label>
                        <input
                            type="text"
                            name="description"
                            placeholder="Brief instruction for admins using this field"
                            value={formData.description}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    <div className="flex items-center gap-6 pt-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                name="is_required"
                                checked={formData.is_required}
                                onChange={handleChange}
                                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-xs font-medium text-gray-700">Required Field</span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                name="is_active"
                                checked={formData.is_active}
                                onChange={handleChange}
                                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-xs font-medium text-gray-700">Active</span>
                        </label>
                    </div>
                </div>

                <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-white">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50 transition"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={submitting}
                        className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-500 transition disabled:opacity-50"
                    >
                        {submitting ? "Saving..." : "Save Custom Field"}
                    </button>
                </div>
            </div>
        </div>
    );
}