
import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

import PaymentMethodSelector from "../../../features/payments/components/PaymentMethodSelector";
import ManualPaymentForm from "../../../features/payments/components/ManualPaymentForm";

import {
    initiatePayment,
    createManualPayment,
} from "../../../features/payments/services/paymentService";

export default function PaymentPage() {
    const { bookingReference } = useParams();
    const location = useLocation();

    // Booking confirmation passed from BookingPage through navigate state.
    const booking = location.state?.booking;
    const packageName = location.state?.packageName || "Your tour booking";

    const [selectedMethod, setSelectedMethod] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [manualPayment, setManualPayment] = useState(null);
    const [proofSubmitted, setProofSubmitted] = useState(false);

    const formatPrice = (amount, currency) => {
        const value = Number(amount);

        if (!Number.isFinite(value)) {
            return "—";
        }

        return `${currency || ""} ${value.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;
    };

    const getErrorMessage = (err) => {
        return (
            err.response?.data?.message ||
            err.message ||
            "Something went wrong. Please try again."
        );
    };

    /**
     * Submit eSewa checkout data as an HTML POST form.
     *
     * eSewa requires form fields, not a normal URL redirect.
     */
    const submitEsewaForm = (paymentData) => {
        const { payment_url, form_data } = paymentData;

        if (!payment_url || !form_data || typeof form_data !== "object") {
            throw new Error("Invalid eSewa checkout information received.");
        }

        const form = document.createElement("form");

        form.method = "POST";
        form.action = payment_url;
        form.style.display = "none";

        Object.entries(form_data).forEach(([key, value]) => {
            const input = document.createElement("input");

            input.type = "hidden";
            input.name = key;
            input.value = String(value ?? "");

            form.appendChild(input);
        });

        document.body.appendChild(form);
        form.submit();
    };

    /**
     * Initialize eSewa or Khalti checkout.
     */
    const handleOnlinePayment = async () => {
        if (!selectedMethod || !bookingReference) {
            setError("Please select a payment method.");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const frontendUrl = window.location.origin;

            const result = await initiatePayment({
                booking_reference: bookingReference,
                gateway: selectedMethod,
                success_url: `${frontendUrl}/payment/success`,
                cancel_url: `${frontendUrl}/payment/failed`,
            });

            if (!result.success || !result.data) {
                throw new Error(
                    result.message || "Unable to initialize payment."
                );
            }

            const paymentData = result.data;

            if (selectedMethod === "esewa") {
                submitEsewaForm(paymentData);
                return;
            }

            if (selectedMethod === "khalti") {
                if (!paymentData.payment_url) {
                    throw new Error(
                        "Khalti checkout URL was not returned by the server."
                    );
                }

                window.location.assign(paymentData.payment_url);
                return;
            }

            throw new Error("Unsupported online payment method.");
        } catch (err) {
            setError(getErrorMessage(err));
            setLoading(false);
        }
    };

    /**
     * Create a bank transfer or Western Union payment request.
     */
    const handleManualPayment = async () => {
        if (!selectedMethod || !bookingReference) {
            setError("Please select a manual payment method.");
            return;
        }

        setLoading(true);
        setError("");
        setManualPayment(null);
        setProofSubmitted(false);

        try {
            const result = await createManualPayment({
                booking_reference: bookingReference,
                payment_method: selectedMethod,
            });

            if (!result.success || !result.data) {
                throw new Error(
                    result.message || "Unable to create manual payment."
                );
            }

            setManualPayment(result.data);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    const handleContinue = () => {
        setError("");

        if (selectedMethod === "esewa" || selectedMethod === "khalti") {
            handleOnlinePayment();
            return;
        }

        if (
            selectedMethod === "bank_transfer" ||
            selectedMethod === "western_union"
        ) {
            handleManualPayment();
            return;
        }

        setError("Please select a payment method.");
    };

    // Booking details are passed from BookingPage using router state.
    if (!booking) {
        return (
            <section className="min-h-[70vh] bg-light-bg px-4 py-16">
                <div className="mx-auto max-w-2xl rounded-2xl border border-border bg-white p-8 text-center shadow-sm">
                    <h1 className="text-2xl font-bold text-deep-navy">
                        Booking details unavailable
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-muted">
                        We could not find the booking information for this
                        payment session. Please return to your booking
                        confirmation and proceed to payment again.
                    </p>

                    <Link
                        to="/packages"
                        className="mt-6 inline-flex rounded-xl bg-primary-btn px-6 py-3 text-sm font-semibold text-white transition hover:bg-btn-hover"
                    >
                        Browse Packages
                    </Link>
                </div>
            </section>
        );
    }

    return (
        <section className="min-h-screen bg-light-bg px-4 py-12 sm:px-6">
            <div className="mx-auto max-w-5xl">
                {/* Page heading */}
                <div className="mb-8 text-center">
                    <p className="text-sm font-semibold uppercase tracking-wider text-primary">
                        Secure Checkout
                    </p>

                    <h1 className="mt-2 text-3xl font-bold text-deep-navy sm:text-4xl">
                        Complete Your Payment
                    </h1>

                    <p className="mt-3 text-sm text-muted">
                        Choose your preferred payment method to continue.
                    </p>
                </div>

                <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
                    {/* Payment section */}
                    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
                        <h2 className="text-xl font-bold text-deep-navy">
                            Payment Method
                        </h2>

                        <p className="mt-2 text-sm text-muted">
                            Select one of the available payment methods below.
                        </p>

                        <div className="mt-6">
                            <PaymentMethodSelector
                                selectedMethod={selectedMethod}
                                onMethodChange={(method) => {
                                    setSelectedMethod(method);
                                    setManualPayment(null);
                                    setProofSubmitted(false);
                                    setError("");
                                }}
                                disabled={loading || !!manualPayment}
                            />
                        </div>

                        {/* Error message */}
                        {error && (
                            <div
                                role="alert"
                                className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                            >
                                {error}
                            </div>
                        )}

                        {/* Continue button */}
                        {!manualPayment && (
                            <button
                                type="button"
                                onClick={handleContinue}
                                disabled={!selectedMethod || loading}
                                className="mt-7 flex w-full items-center justify-center rounded-xl bg-primary-btn px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-btn-hover disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {loading
                                    ? "Please wait..."
                                    : selectedMethod === "esewa" ||
                                        selectedMethod === "khalti"
                                      ? "Proceed to Online Payment"
                                      : selectedMethod
                                        ? "Continue with Manual Payment"
                                        : "Select a Payment Method"}
                            </button>
                        )}

                        {/* Manual payment instructions and proof form */}
                        {manualPayment && !proofSubmitted && (
                            <div className="mt-8 border-t border-border pt-7">
                                <h3 className="text-lg font-bold text-deep-navy">
                                    Payment Instructions
                                </h3>

                                <p className="mt-2 text-sm text-muted">
                                    Follow the instructions below and submit
                                    your payment proof.
                                </p>

                                <div className="mt-5">
                                    <ManualPaymentForm
                                        bookingReference={bookingReference}
                                        payment={manualPayment}
                                        onProofSubmitted={() => {
                                            setProofSubmitted(true);
                                        }}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Proof submitted confirmation */}
                        {proofSubmitted && (
                            <div className="mt-7 rounded-xl border border-green-200 bg-green-50 p-5">
                                <h3 className="font-semibold text-green-800">
                                    Payment proof submitted
                                </h3>

                                <p className="mt-2 text-sm leading-6 text-green-700">
                                    Your payment proof has been submitted.
                                    Our team will review it and update your
                                    payment status.
                                </p>

                                <p className="mt-3 text-sm text-green-800">
                                    Payment reference:{" "}
                                    <strong>
                                        {manualPayment.payment_reference}
                                    </strong>
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Booking summary */}
                    <aside className="h-fit rounded-2xl border border-border bg-white p-6 shadow-sm">
                        <h2 className="text-xl font-bold text-deep-navy">
                            Booking Summary
                        </h2>

                        <div className="mt-6 space-y-4">
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wide text-muted">
                                    Package
                                </p>

                                <p className="mt-1 font-semibold text-deep-navy">
                                    {packageName}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-medium uppercase tracking-wide text-muted">
                                    Booking Reference
                                </p>

                                <p className="mt-1 break-all font-semibold text-deep-navy">
                                    {booking.booking_reference ||
                                        bookingReference}
                                </p>
                            </div>

                            <div className="border-t border-border pt-4">
                                <div className="flex justify-between gap-4 text-sm">
                                    <span className="text-muted">
                                        Subtotal
                                    </span>

                                    <span className="font-medium text-deep-navy">
                                        {formatPrice(
                                            booking.subtotal,
                                            booking.currency
                                        )}
                                    </span>
                                </div>

                                <div className="mt-3 flex justify-between gap-4 text-sm">
                                    <span className="text-muted">
                                        Discount
                                    </span>

                                    <span className="font-medium text-green-600">
                                        -{" "}
                                        {formatPrice(
                                            booking.discount_amount || 0,
                                            booking.currency
                                        )}
                                    </span>
                                </div>
                            </div>

                            <div className="border-t border-border pt-4">
                                <div className="flex items-center justify-between gap-4">
                                    <span className="font-semibold text-deep-navy">
                                        Total Amount
                                    </span>

                                    <span className="text-xl font-bold text-primary">
                                        {formatPrice(
                                            booking.total_amount,
                                            booking.currency
                                        )}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 rounded-xl bg-light-accent p-4">
                            <p className="text-xs leading-5 text-muted">
                                Your booking will be confirmed after successful
                                online payment or after your manual payment
                                has been reviewed and approved.
                            </p>
                        </div>
                    </aside>
                </div>
            </div>
        </section>
    );
}
