import { useMemo } from "react";

export default function PackagePricingBuilder({
    pricingTiers = [],
    setPricingTiers,
    errors = {},
}) {
    const adultTiers = useMemo(
        () =>
            pricingTiers
                .map((tier, index) => ({ ...tier, index }))
                .filter((tier) => tier.traveller_type === "adult"),
        [pricingTiers]
    );

    const childTiers = useMemo(
        () =>
            pricingTiers
                .map((tier, index) => ({ ...tier, index }))
                .filter((tier) => tier.traveller_type === "child"),
        [pricingTiers]
    );

    function addTier(type) {
        setPricingTiers((previous) => [
            ...previous,
            {
                traveller_type: type,
                min_travellers: "",
                max_travellers: "",
                price_per_person: "",
                currency: "USD",
                status: true,
            },
        ]);
    }

    function updateTier(index, field, value) {
        setPricingTiers((previous) =>
            previous.map((tier, tierIndex) =>
                tierIndex === index
                    ? {
                          ...tier,
                          [field]: value,
                      }
                    : tier
            )
        );
    }

    function removeTier(index) {
        setPricingTiers((previous) =>
            previous.filter((_, tierIndex) => tierIndex !== index)
        );
    }

    function formatGroupSize(tier) {
        if (!tier.min_travellers) {
            return "—";
        }

        if (!tier.max_travellers) {
            return `${tier.min_travellers}+`;
        }

        return `${tier.min_travellers} – ${tier.max_travellers}`;
    }

    function renderTier(tier) {
        return (
            <div
                key={tier.index}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
                    {/* Minimum */}
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                            Minimum Travellers
                        </label>

                        <input
                            type="number"
                            min="1"
                            value={tier.min_travellers}
                            onChange={(event) =>
                                updateTier(
                                    tier.index,
                                    "min_travellers",
                                    event.target.value
                                )
                            }
                            placeholder="e.g. 1"
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                        />
                    </div>

                    {/* Maximum */}
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                            Maximum Travellers
                        </label>

                        <input
                            type="number"
                            min={tier.min_travellers || 1}
                            value={tier.max_travellers}
                            onChange={(event) =>
                                updateTier(
                                    tier.index,
                                    "max_travellers",
                                    event.target.value
                                )
                            }
                            placeholder="Unlimited"
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                        />

                        <p className="mt-1 text-[11px] text-slate-400">
                            Empty = unlimited
                        </p>
                    </div>

                    {/* Price */}
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                            Price Per Person
                        </label>

                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={tier.price_per_person}
                            onChange={(event) =>
                                updateTier(
                                    tier.index,
                                    "price_per_person",
                                    event.target.value
                                )
                            }
                            placeholder="e.g. 150"
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                        />
                    </div>

                    {/* Currency */}
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                            Currency
                        </label>

                        <select
                            value={tier.currency}
                            onChange={(event) =>
                                updateTier(
                                    tier.index,
                                    "currency",
                                    event.target.value
                                )
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                        >
                            <option value="USD">USD</option>
                            <option value="NPR">NPR</option>
                            <option value="EUR">EUR</option>
                            <option value="GBP">GBP</option>
                            <option value="INR">INR</option>
                        </select>
                    </div>

                    {/* Remove */}
                    <div className="flex items-end">
                        <button
                            type="button"
                            onClick={() => removeTier(tier.index)}
                            className="w-full rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                        >
                            Remove
                        </button>
                    </div>
                </div>

                {/* Preview */}
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs">
                    <span className="font-medium text-slate-500">
                        Preview:
                    </span>

                    <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">
                        {formatGroupSize(tier)} travellers
                    </span>

                    {tier.price_per_person && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
                            {tier.currency}{" "}
                            {Number(tier.price_per_person).toFixed(2)} / person
                        </span>
                    )}
                </div>
            </div>
        );
    }

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            {/* Header */}
            <div className="mb-6">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                    Pricing
                </h2>

                <p className="mt-1.5 max-w-2xl text-sm text-slate-500">
                    Configure flexible per-person pricing based on the number
                    of travellers. You can create different pricing ranges
                    for adults and children.
                </p>
            </div>

            {/* General error */}
            {errors.general && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                    {errors.general}
                </div>
            )}

            {/* Adult Pricing */}
            <div>
                <div className="mb-3 flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                            Adult Pricing
                        </h3>

                        <p className="mt-0.5 text-xs text-slate-500">
                            Set prices based on adult group size.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => addTier("adult")}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                        <span className="text-base leading-none">+</span>
                        Add Adult Tier
                    </button>
                </div>

                {adultTiers.length > 0 ? (
                    <div className="space-y-3">
                        {adultTiers.map(renderTier)}
                    </div>
                ) : (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center">
                        <p className="text-sm font-medium text-slate-600">
                            No adult pricing tiers added.
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                            Add at least one tier if this package uses adult
                            pricing.
                        </p>
                    </div>
                )}
            </div>

            {/* Divider */}
            <div className="my-8 border-t border-slate-200" />

            {/* Child Pricing */}
            <div>
                <div className="mb-3 flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                            Child Pricing
                        </h3>

                        <p className="mt-0.5 text-xs text-slate-500">
                            Optional pricing rules for children.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => addTier("child")}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                        <span className="text-base leading-none">+</span>
                        Add Child Tier
                    </button>
                </div>

                {childTiers.length > 0 ? (
                    <div className="space-y-3">
                        {childTiers.map(renderTier)}
                    </div>
                ) : (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center">
                        <p className="text-sm font-medium text-slate-600">
                            No child pricing tiers added.
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                            Child pricing is optional.
                        </p>
                    </div>
                )}
            </div>

            {/* Pricing note */}
            <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
                <p className="text-xs leading-5 text-blue-700">
                    <strong>Tip:</strong> Leave the maximum travellers empty
                    for an open-ended tier. For example, minimum{" "}
                    <strong>11</strong> with no maximum becomes{" "}
                    <strong>11+</strong>.
                </p>
            </div>
        </section>
    );
}