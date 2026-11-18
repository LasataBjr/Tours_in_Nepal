
export default function PaymentSummary({
    bookingReference,
    amount,
    currency,
    gatewayAmount,
    gatewayCurrency,
    exchangeRate,
}) {
    const formatAmount = (value, currencyCode) => {
        if (value === undefined || value === null) return "—";

        return `${currencyCode || ""} ${Number(value).toLocaleString(
            undefined,
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }
        )}`;
    };

    return (
        <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-gray-900">
                Payment Summary
            </h2>

            <div className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Booking Reference</span>
                    <span className="text-right font-medium text-gray-900">
                        {bookingReference || "—"}
                    </span>
                </div>

                <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Booking Amount</span>
                    <span className="font-medium text-gray-900">
                        {formatAmount(amount, currency)}
                    </span>
                </div>

                {gatewayAmount !== undefined && gatewayAmount !== null && (
                    <>
                        <div className="border-t border-gray-200 pt-3">
                            <div className="flex justify-between gap-4">
                                <span className="text-gray-500">
                                    Gateway Amount
                                </span>
                                <span className="font-medium text-gray-900">
                                    {formatAmount(gatewayAmount, gatewayCurrency)}
                                </span>
                            </div>
                        </div>

                        {exchangeRate !== undefined && exchangeRate !== null && (
                            <div className="flex justify-between gap-4">
                                <span className="text-gray-500">
                                    Exchange Rate
                                </span>
                                <span className="text-gray-900">
                                    {Number(exchangeRate).toFixed(6)}
                                </span>
                            </div>
                        )}
                    </>
                )}
            </div>
        </section>
    );
}
