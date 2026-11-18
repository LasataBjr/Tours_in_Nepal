
export default function OnlinePaymentOptions({
    selectedMethod,
    onProceed,
    loading = false,
}) {
    if (!["esewa", "khalti"].includes(selectedMethod)) {
        return null;
    }

    const gatewayName =
        selectedMethod === "esewa" ? "eSewa" : "Khalti";

    return (
        <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-gray-900">
                Online Payment
            </h2>

            <p className="mt-2 text-sm text-gray-600">
                You will be redirected to {gatewayName} to complete
                your payment.
            </p>

            <button
                type="button"
                onClick={onProceed}
                disabled={loading}
                className="mt-5 w-full rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {loading
                    ? "Connecting to payment gateway..."
                    : `Continue with ${gatewayName}`}
            </button>
        </section>
    );
}
