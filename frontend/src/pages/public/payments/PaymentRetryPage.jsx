
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import api from "../../../api/axios";
import { initiatePayment } from "../../../services/paymentService";
import EsewaCheckoutForm from "../../../components/payments/EsewaCheckoutForm";

export default function PaymentRetryPage() {
    const { bookingReference } = useParams();

    const [booking, setBooking] = useState(null);
    const [gateway, setGateway] = useState("esewa");
    const [paymentData, setPaymentData] = useState(null);

    const [loading, setLoading] = useState(true);
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [error, setError] = useState("");

    
    // Load the existing booking.
    useEffect(() => {
        let cancelled = false;

        async function fetchBooking() {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(
                    `/v1/bookings/${encodeURIComponent(
                        bookingReference
                    )}/payment`
                );

                if (!response.data.success) {
                    throw new Error(
                        response.data.message ||
                            "Unable to retrieve booking."
                    );
                }

                if (!cancelled) {
                    setBooking(response.data.data);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                            err.message ||
                            "Unable to load booking details."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        if (bookingReference) {
            fetchBooking();
        }

        return () => {
            cancelled = true;
        };
    }, [bookingReference]);

    console.log("Booking reference from API:", booking?.booking_reference);
    console.log("Route booking reference:", bookingReference);

    // Start a new payment attempt for the same booking.
    async function handleRetryPayment() {
        if (!booking) return;

        try {
            setPaymentLoading(true);
            setError("");
            setPaymentData(null);

            const frontendUrl = window.location.origin;

            const response = await initiatePayment({
                booking_reference: booking.booking_reference,
                gateway,
                success_url:
                    `${frontendUrl}/payment/success?booking_reference=` +
                    encodeURIComponent(booking.booking_reference),
                cancel_url:
                    `${frontendUrl}/payment/failed?booking_reference=` +
                    encodeURIComponent(booking.booking_reference),
            });

            if (!response?.success || !response?.data) {
                throw new Error(
                    response?.message ||
                        "Unable to initialize payment."
                );
            }

            const data = response.data;

            if (gateway === "esewa") {
                if (!data.payment_url || !data.form_data) {
                    throw new Error(
                        "Invalid eSewa checkout information."
                    );
                }

                setPaymentData(data);
                return;
            }

            if (gateway === "khalti") {
                if (!data.payment_url) {
                    throw new Error(
                        "Khalti checkout URL was not returned."
                    );
                }

                window.location.assign(data.payment_url);
                return;
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    err.message ||
                    "Unable to retry payment."
            );
        } finally {
            setPaymentLoading(false);
        }
    }

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p className="text-slate-600">
                    Loading booking details...
                </p>
            </div>
        );
    }

    if (error && !booking) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
                <div className="w-full max-w-lg rounded-xl bg-white p-8 text-center shadow">
                    <h1 className="mb-3 text-xl font-bold text-red-700">
                        Unable to Continue Payment
                    </h1>

                    <p className="text-slate-600">{error}</p>

                    <a
                        href="/"
                        className="mt-6 inline-block rounded-lg bg-slate-800 px-5 py-3 text-white"
                    >
                        Back to Home
                    </a>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            <div className="mx-auto max-w-xl rounded-xl bg-white p-8 shadow">

                <h1 className="mb-2 text-2xl font-bold text-slate-900">
                    Complete Your Payment
                </h1>

                <p className="mb-6 text-slate-600">
                    Your previous payment was not completed.
                    You can try again using the same booking.
                </p>

                <div className="mb-6 space-y-3 rounded-lg bg-slate-100 p-4">
                    <div>
                        <p className="text-xs text-slate-500">
                            Booking Reference
                        </p>
                        <p className="font-semibold">
                            {booking.booking_reference}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-slate-500">
                            Package
                        </p>
                        <p className="font-semibold">
                            {booking.package?.title || "Travel Package"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-slate-500">
                            Booking Status
                        </p>
                        <p className="font-semibold capitalize">
                            {booking.booking_status.replaceAll("_", " ")}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-slate-500">
                            Amount Due
                        </p>
                        <p className="text-xl font-bold">
                            {booking.currency}{" "}
                            {Number(booking.total_amount).toFixed(2)}
                        </p>
                    </div>
                </div>

                {!paymentData && (
                    <>
                        <h2 className="mb-3 font-semibold text-slate-800">
                            Select Payment Method
                        </h2>

                        <div className="mb-6 space-y-3">
                            <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4">
                                <input
                                    type="radio"
                                    name="gateway"
                                    value="esewa"
                                    checked={gateway === "esewa"}
                                    onChange={() => setGateway("esewa")}
                                />
                                <span>eSewa</span>
                            </label>

                            <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4">
                                <input
                                    type="radio"
                                    name="gateway"
                                    value="khalti"
                                    checked={gateway === "khalti"}
                                    onChange={() => setGateway("khalti")}
                                />
                                <span>Khalti</span>
                            </label>
                        </div>

                        <button
                            type="button"
                            onClick={handleRetryPayment}
                            disabled={paymentLoading}
                            className="w-full rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                        >
                            {paymentLoading
                                ? "Preparing Payment..."
                                : "Try Payment Again"}
                        </button>
                    </>
                )}

                {paymentData && gateway === "esewa" && (
                    <div className="mt-6">
                        <p className="mb-4 text-sm text-slate-600">
                            Your eSewa payment session is ready.
                        </p>

                        <EsewaCheckoutForm
                            paymentUrl={paymentData.payment_url}
                            formData={paymentData.form_data}
                        />
                    </div>
                )}

                {error && (
                    <div className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}
            </div>
        </div>
    );
}
