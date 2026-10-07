import { useEffect, useState } from "react";
import { offerService } from "../../offers/services/offerService";

export default function PackageOfferSelector({
    selectedOfferIds = [],
    setSelectedOfferIds,
    errors = {},
}) {
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function fetchOffers() {
        try {
            setLoading(true);
            setError("");

            const response = await offerService.getOffers({
                per_page: 50,
            });

            setOffers(response.data || []);
        } catch (err) {
            console.error(
                "Fetch offers error:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Failed to load offers."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchOffers();
    }, []);

    function isOfferCurrentlyUsable(offer) {
        if (!offer.status) {
            return false;
        }

        const now = new Date();

        if (
            offer.start_date &&
            new Date(offer.start_date) > now
        ) {
            return false;
        }

        if (
            offer.end_date &&
            new Date(offer.end_date) < now
        ) {
            return false;
        }

        return true;
    }

    function handleToggleOffer(offerId) {
        setSelectedOfferIds((currentIds) => {
            if (currentIds.includes(offerId)) {
                return currentIds.filter(
                    (id) => id !== offerId
                );
            }

            return [...currentIds, offerId];
        });
    }

    function formatDiscount(offer) {
        if (offer.discount_type === "percentage") {
            return `${offer.discount_value}% OFF`;
        }

        return `${offer.discount_value} OFF`;
    }

    function formatDate(date) {
        if (!date) {
            return null;
        }

        return new Date(date).toLocaleDateString();
    }

    const usableOffers = offers.filter(
        isOfferCurrentlyUsable
    );

    return (
        <section className="rounded-lg border bg-white p-6">
            {/* Header */}
            <div className="mb-5">
                <h2 className="text-lg font-semibold text-gray-900">
                    Package Offers
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Select existing promotional offers that
                    should apply to this package.
                </p>
            </div>

            {/* Loading */}
            {loading && (
                <div className="rounded-md bg-gray-50 p-4 text-sm text-gray-500">
                    Loading available offers...
                </div>
            )}

            {/* Error */}
            {!loading && error && (
                <div className="rounded-md bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* No Offers */}
            {!loading &&
                !error &&
                usableOffers.length === 0 && (
                    <div className="rounded-md border border-dashed p-6 text-center">
                        <p className="text-sm text-gray-500">
                            No active offers are currently
                            available.
                        </p>
                    </div>
                )}

            {/* Offers */}
            {!loading &&
                !error &&
                usableOffers.length > 0 && (
                    <div className="space-y-3">
                        {usableOffers.map((offer) => {
                            const selected =
                                selectedOfferIds.includes(
                                    offer.id
                                );

                            return (
                                <label
                                    key={offer.id}
                                    className={`block cursor-pointer rounded-lg border p-4 transition ${
                                        selected
                                            ? "border-blue-500 bg-blue-50"
                                            : "border-gray-200 hover:border-gray-300"
                                    }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <input
                                            type="checkbox"
                                            checked={selected}
                                            onChange={() =>
                                                handleToggleOffer(
                                                    offer.id
                                                )
                                            }
                                            className="mt-1 h-4 w-4 rounded border-gray-300"
                                        />

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div>
                                                    <h3 className="font-medium text-gray-900">
                                                        {offer.name}
                                                    </h3>

                                                    <p className="mt-1 font-mono text-xs text-gray-500">
                                                        {offer.code}
                                                    </p>
                                                </div>

                                                <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700">
                                                    {formatDiscount(
                                                        offer
                                                    )}
                                                </span>
                                            </div>

                                            {(offer.start_date ||
                                                offer.end_date) && (
                                                <p className="mt-2 text-xs text-gray-500">
                                                    Valid{" "}
                                                    {formatDate(
                                                        offer.start_date
                                                    ) || "now"}
                                                    {" → "}
                                                    {formatDate(
                                                        offer.end_date
                                                    ) || "No expiry"}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </label>
                            );
                        })}
                    </div>
                )}

            {/* Selection Summary */}
            {selectedOfferIds.length > 0 && (
                <div className="mt-5 rounded-md bg-blue-50 px-4 py-3">
                    <p className="text-sm font-medium text-blue-800">
                        {selectedOfferIds.length} offer
                        {selectedOfferIds.length !== 1
                            ? "s"
                            : ""}{" "}
                        selected
                    </p>
                </div>
            )}

            {/* Validation Error */}
            {errors.offer_ids && (
                <p className="mt-3 text-sm text-red-600">
                    {Array.isArray(errors.offer_ids)
                        ? errors.offer_ids[0]
                        : errors.offer_ids}
                </p>
            )}
        </section>
    );
}