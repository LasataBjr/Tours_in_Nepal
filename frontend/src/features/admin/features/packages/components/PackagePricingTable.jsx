import { useEffect, useState } from "react";

import {
    getPackagePricings,
    createPackagePricing,
    updatePackagePricing,
    deletePackagePricing,
} from "../services/packagePricingService";

export default function PackagePricingTable({ packageId }) {
    const [pricings, setPricings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState({
        traveller_type: "adult",
        min_travellers: "",
        max_travellers: "",
        price_per_person: "",
        currency: "USD",
        status: true,
    });

    useEffect(() => {
        loadPricings();
    }, [packageId]);

    async function loadPricings() {
        try {
            setLoading(true);
            setError("");

            const response = await getPackagePricings(packageId);

            setPricings(response.data || []);
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                    "Failed to load pricing information."
            );
        } finally {
            setLoading(false);
        }
    }

    function resetForm() {
        setForm({
            traveller_type: "adult",
            min_travellers: "",
            max_travellers: "",
            price_per_person: "",
            currency: "USD",
            status: true,
        });

        setEditingId(null);
    }

    function openCreateForm() {
        resetForm();
        setShowForm(true);
        setError("");
    }

    function openEditForm(pricing) {
        setEditingId(pricing.id);

        setForm({
            traveller_type: pricing.traveller_type,
            min_travellers: pricing.min_travellers,
            max_travellers: pricing.max_travellers ?? "",
            price_per_person: pricing.price_per_person,
            currency: pricing.currency || "USD",
            status: pricing.status,
        });

        setShowForm(true);
        setError("");
    }

    function closeForm() {
        setShowForm(false);
        resetForm();
    }

    function handleChange(event) {
        const { name, value, type, checked } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        try {
            setSaving(true);
            setError("");

            const payload = {
                traveller_type: form.traveller_type,
                min_travellers: Number(form.min_travellers),
                max_travellers:
                    form.max_travellers === ""
                        ? null
                        : Number(form.max_travellers),
                price_per_person: Number(form.price_per_person),
                currency: form.currency.toUpperCase(),
                status: form.status,
            };

            if (editingId) {
                await updatePackagePricing(editingId, payload);
            } else {
                await createPackagePricing(packageId, payload);
            }

            await loadPricings();

            closeForm();
        } catch (err) {
            console.error(err);

            const validationErrors = err.response?.data?.errors;

            if (validationErrors) {
                const messages = Object.values(validationErrors)
                    .flat()
                    .join(" ");

                setError(messages);
            } else {
                setError(
                    err.response?.data?.message ||
                        "Failed to save pricing."
                );
            }
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(pricingId) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this pricing tier?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setError("");

            await deletePackagePricing(pricingId);

            await loadPricings();
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                    "Failed to delete pricing tier."
            );
        }
    }

    function formatGroupSize(pricing) {
        if (!pricing.max_travellers) {
            return `${pricing.min_travellers}+`;
        }

        return `${pricing.min_travellers} – ${pricing.max_travellers}`;
    }

    if (loading) {
        return (
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="p-6">
                    <div className="animate-pulse space-y-4">
                        <div className="h-6 w-40 rounded bg-slate-200" />
                        <div className="h-12 rounded bg-slate-100" />
                        <div className="h-12 rounded bg-slate-100" />
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* Header */}
            <div className="flex flex-col gap-4 border-b border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                        Pricing
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Configure flexible per-person pricing based on
                        traveller group size.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreateForm}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                    <span className="text-lg leading-none">+</span>
                    Add Pricing Tier
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="mx-6 mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Form */}
            {showForm && (
                <div className="border-b border-slate-200 bg-slate-50/70 p-6">
                    <div className="mb-5">
                        <h3 className="text-base font-semibold text-slate-900">
                            {editingId
                                ? "Edit Pricing Tier"
                                : "Add Pricing Tier"}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            Define the price charged per traveller for a
                            specific group size.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {/* Traveller Type */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Traveller Type
                                </label>

                                <select
                                    name="traveller_type"
                                    value={form.traveller_type}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                                >
                                    <option value="adult">Adult</option>
                                    <option value="child">Child</option>
                                </select>
                            </div>

                            {/* Minimum */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Minimum Travellers
                                </label>

                                <input
                                    type="number"
                                    name="min_travellers"
                                    min="1"
                                    required
                                    value={form.min_travellers}
                                    onChange={handleChange}
                                    placeholder="e.g. 1"
                                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                                />
                            </div>

                            {/* Maximum */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Maximum Travellers
                                </label>

                                <input
                                    type="number"
                                    name="max_travellers"
                                    min={form.min_travellers || 1}
                                    value={form.max_travellers}
                                    onChange={handleChange}
                                    placeholder="Leave empty for unlimited"
                                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                                />

                                <p className="mt-1.5 text-xs text-slate-500">
                                    Empty means this tier applies to
                                    everyone above the minimum.
                                </p>
                            </div>

                            {/* Price */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Price Per Person
                                </label>

                                <input
                                    type="number"
                                    name="price_per_person"
                                    min="0"
                                    step="0.01"
                                    required
                                    value={form.price_per_person}
                                    onChange={handleChange}
                                    placeholder="e.g. 120"
                                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                                />
                            </div>

                            {/* Currency */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Currency
                                </label>

                                <select
                                    name="currency"
                                    value={form.currency}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                                >
                                    <option value="USD">
                                        USD — US Dollar
                                    </option>

                                    <option value="NPR">
                                        NPR — Nepalese Rupee
                                    </option>

                                    <option value="EUR">
                                        EUR — Euro
                                    </option>

                                    <option value="GBP">
                                        GBP — British Pound
                                    </option>

                                    <option value="INR">
                                        INR — Indian Rupee
                                    </option>
                                </select>
                            </div>

                            {/* Status */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Status
                                </label>

                                <label className="flex h-[42px] cursor-pointer items-center gap-3 rounded-xl border border-slate-300 bg-white px-4">
                                    <input
                                        type="checkbox"
                                        name="status"
                                        checked={form.status}
                                        onChange={handleChange}
                                        className="h-4 w-4 rounded border-slate-300"
                                    />

                                    <span className="text-sm font-medium text-slate-700">
                                        Active pricing tier
                                    </span>
                                </label>
                            </div>
                        </div>

                        {/* Form actions */}
                        <div className="mt-6 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={closeForm}
                                disabled={saving}
                                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {saving
                                    ? "Saving..."
                                    : editingId
                                    ? "Update Pricing"
                                    : "Save Pricing"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Pricing Table */}
            <div className="overflow-x-auto">
                {pricings.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-xl">
                            $
                        </div>

                        <h3 className="text-sm font-semibold text-slate-900">
                            No pricing tiers yet
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            Add your first pricing tier for this package.
                        </p>
                    </div>
                ) : (
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Traveller
                                </th>

                                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Group Size
                                </th>

                                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Price / Person
                                </th>

                                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Status
                                </th>

                                <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100 bg-white">
                            {pricings.map((pricing) => (
                                <tr
                                    key={pricing.id}
                                    className="transition hover:bg-slate-50"
                                >
                                    <td className="whitespace-nowrap px-6 py-4">
                                        <span className="font-medium capitalize text-slate-900">
                                            {pricing.traveller_type}
                                        </span>
                                    </td>

                                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                                        {formatGroupSize(pricing)}
                                    </td>

                                    <td className="whitespace-nowrap px-6 py-4">
                                        <span className="font-semibold text-slate-900">
                                            {pricing.currency}{" "}
                                            {Number(
                                                pricing.price_per_person
                                            ).toFixed(2)}
                                        </span>
                                    </td>

                                    <td className="whitespace-nowrap px-6 py-4">
                                        {pricing.status ? (
                                            <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                                                Active
                                            </span>
                                        ) : (
                                            <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                                                Inactive
                                            </span>
                                        )}
                                    </td>

                                    <td className="whitespace-nowrap px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openEditForm(pricing)
                                                }
                                                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDelete(pricing.id)
                                                }
                                                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </section>
    );
}