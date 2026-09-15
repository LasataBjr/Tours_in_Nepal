import { useState } from "react";
import EsewaCheckoutForm from "../../../components/payments/EsewaCheckoutForm";
import { initiatePayment } from "../../../services/paymentService";

import api from "../../../api/axios";

export default function CheckoutPage() {
    // Temporary booking reference for Step 8 testing. 
    // Later this will come from the actual booking flow. 
    const bookingReference = "TNP-TEST-ESEWA-RETRY-001";

    const [paymentData, setPaymentData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleInitiatePayment = async () => {
        setLoading(true);
        setError("");
        try {
            const response = await api.post("/v1/payments/initiate", {
                booking_reference: bookingReference,
                gateway: "esewa",
                // These must eventually point to your real React routes. 
                success_url: "http://localhost:5173/payment/success",
                cancel_url: "http://localhost:5173/payment/cancel",
            });

            if (!response.data.success) {
                throw new Error(
                    response.data.message || "Payment initialization failed."
                );
            }

            console.log("Payment initiation response:", response.data.data);
            setPaymentData(response.data.data);
        } catch (error) {
            console.error("Payment initiation failed:", error);

            setError(
                error.response?.data?.message ||
                error.message ||
                "Unable to initialize payment."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            <div className="mx-auto max-w-xl rounded-xl bg-white p-8 shadow">
                <h1 className="mb-2 text-2xl font-bold text-slate-900">
                    Checkout
                </h1>

                <p className="mb-6 text-slate-600">
                    Booking: {bookingReference}
                </p>

                {!paymentData ? (
                    <button
                        type="button"
                        onClick={handleInitiatePayment}
                        disabled={loading}
                        className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading
                            ? "Preparing eSewa Payment..."
                            : "Proceed to eSewa Payment"}
                    </button>
                ) : (
                    <div>
                        <div className="mb-6 rounded-lg bg-slate-100 p-4">
                            <p>
                                <strong>Payment:</strong>{" "}
                                {paymentData.payment_reference}
                            </p>

                            <p>
                                <strong>Amount:</strong>{" "}
                                {paymentData.converted_gateway_amount}{" "}
                                {paymentData.gateway_currency}
                            </p>

                            <p>
                                <strong>Exchange rate:</strong>{" "}
                                {paymentData.exchange_rate}
                            </p>
                        </div>

                        <EsewaCheckoutForm
                            paymentUrl={paymentData.payment_url}
                            formData={paymentData.form_data}
                        />
                    </div>
                )}

                {error && (
                    <div className="mt-6 rounded-lg bg-red-50 p-4 text-red-700">
                        {error}
                    </div>
                )}
            </div>
        </div>
    );
}