
const paymentMethods = [
    {
        value: "esewa",
        label: "eSewa",
        description: "Pay securely using your eSewa account.",
        type: "online",
    },
    {
        value: "khalti",
        label: "Khalti",
        description: "Pay using your Khalti account.",
        type: "online",
    },
    {
        value: "bank_transfer",
        label: "Bank Transfer",
        description: "Transfer the amount to our bank account.",
        type: "manual",
    },
    {
        value: "western_union",
        label: "Western Union",
        description: "Send payment through Western Union.",
        type: "manual",
    },
];

export default function PaymentMethodSelector({
    selectedMethod,
    onMethodChange,
    disabled = false,
}) {
    return (
        <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
                Select Payment Method
            </h2>

            <div className="space-y-3">
                {paymentMethods.map((method) => (
                    <label
                        key={method.value}
                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition ${
                            selectedMethod === method.value
                                ? "border-blue-600 bg-blue-50"
                                : "border-gray-200 hover:border-gray-400"
                        } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
                    >
                        <input
                            type="radio"
                            name="payment_method"
                            value={method.value}
                            checked={selectedMethod === method.value}
                            onChange={() => onMethodChange(method.value)}
                            disabled={disabled}
                            className="mt-1 accent-blue-600"
                        />

                        <div className="flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-medium text-gray-900">
                                    {method.label}
                                </span>

                                <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">
                                    {method.type === "online"
                                        ? "Online"
                                        : "Manual"}
                                </span>
                            </div>

                            <p className="mt-1 text-sm text-gray-500">
                                {method.description}
                            </p>
                        </div>
                    </label>
                ))}
            </div>
        </section>
    );
}
