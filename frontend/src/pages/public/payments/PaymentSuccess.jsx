
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../../../api/axios";

export default function PaymentSuccess() {
    const [searchParams] = useSearchParams();

    const [status, setStatus] = useState("verifying");
    const [message, setMessage] = useState("Checking your payment...");
    const [details, setDetails] = useState(null);

    useEffect(() => {
        let cancelled = false;

        const verifyAndFetchDetails = async () => {
            try {
                let paymentReference =
                    searchParams.get("payment_reference");

                let bookingReference =
                    searchParams.get("booking_reference");

                const encodedData = searchParams.get("data");

                // eSewa callback verification
                if (encodedData) {
                    const verificationResponse = await api.post(
                        "/v1/payments/verify",
                        { data: encodedData }
                    );

                    if (!verificationResponse.data.success) {
                        throw new Error(
                            verificationResponse.data.message ||
                            "eSewa payment verification failed."
                        );
                    }

                    paymentReference =
                        verificationResponse.data.data.payment_reference;

                    bookingReference =
                        verificationResponse.data.data.booking_reference;
                }

                // Khalti redirects should provide both references.
                if (!paymentReference || !bookingReference) {
                    console.error("Missing payment references:", {
                        paymentReference,
                        bookingReference,
                        currentUrl: window.location.href,
                    });

                    throw new Error(
                        "Payment or booking reference was not received. Please contact support with your booking details."
                    );
                }

                const confirmationResponse = await api.get(
                    `/v1/bookings/${encodeURIComponent(
                        bookingReference
                    )}/confirmation`,
                    {
                        params: {
                            payment_reference: paymentReference,
                        },
                    }
                );

                if (!confirmationResponse.data.success) {
                    throw new Error(
                        confirmationResponse.data.message ||
                        "Unable to retrieve payment confirmation."
                    );
                }

                if (cancelled) return;

                setDetails(confirmationResponse.data.data);
                setStatus("success");
                setMessage(
                    "Payment verified successfully. Your booking is confirmed."
                );

            } catch (error) {
                console.error("Payment confirmation error:", error);

                if (cancelled) return;

                setStatus("error");
                setMessage(
                    error.response?.data?.message ||
                    error.message ||
                    "Unable to confirm your payment."
                );
            }
        };

        verifyAndFetchDetails();

        return () => {
            cancelled = true;
        };
    }, [searchParams]);

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
            <div className="w-full max-w-lg rounded-xl bg-white p-8 shadow">

                {status === "verifying" && (
                    <div className="text-center">
                        <h1 className="mb-3 text-2xl font-bold text-slate-900">
                            Verifying Payment
                        </h1>
                        <p className="text-slate-600">{message}</p>
                    </div>
                )}

                {status === "success" && details && (
                    <div>
                        <div className="mb-6 text-center">
                            <h1 className="mb-3 text-2xl font-bold text-green-700">
                                Payment Successful
                            </h1>
                            <p className="text-slate-600">{message}</p>
                        </div>

                        <div className="space-y-3 rounded-lg bg-slate-50 p-5">
                            <Detail label="Booking Reference">
                                {details.booking.booking_reference}
                            </Detail>

                            <Detail label="Package">
                                {details.booking.package?.title || "Tour"}
                            </Detail>

                            <Detail label="Payment Reference">
                                {details.payment.payment_reference}
                            </Detail>

                            <Detail label="Payment Method">
                                {details.payment.gateway}
                            </Detail>

                            <Detail label="Amount Paid">
                                {details.payment.currency}{" "}
                                {Number(details.payment.amount).toFixed(2)}
                            </Detail>

                            <Detail label="Payment Status">
                                {details.payment.status}
                            </Detail>

                            <Detail label="Booking Status">
                                {details.booking.status}
                            </Detail>
                        </div>
                    </div>
                )}

                {status === "error" && (
                    <div className="text-center">
                        <h1 className="mb-3 text-2xl font-bold text-red-700">
                            Payment Confirmation Issue
                        </h1>
                        <p className="text-slate-600">{message}</p>
                    </div>
                )}
            </div>
        </div>
    );
}

function Detail({ label, children }) {
    return (
        <div className="flex justify-between gap-4">
            <span className="text-slate-500">{label}</span>
            <span className="break-all text-right font-semibold text-slate-900">
                {children}
            </span>
        </div>
    );
}
