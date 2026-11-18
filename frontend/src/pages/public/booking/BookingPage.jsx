
import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";

import { usePackage } from "../../../features/packages/hooks/usePackage";
import { createBooking } from "../../../features/booking/services/bookingService";

import CustomerForm from "../../../features/booking/components/CustomerForm";
import TravellerList from "../../../features/booking/components/TravellerList";
import BookingSummary from "../../../features/booking/components/BookingSummary";

import PaymentMethodSelector from "../../../features/payments/components/PaymentMethodSelector";
import ManualPaymentForm from "../../../features/payments/components/ManualPaymentForm";
import { initiatePayment, createManualPayment }  from "../../../features/payments/services/paymentService";

import Loading from "../../../components/feedback/Loading";
import ErrorMessage from "../../../components/feedback/ErrorMessage";
import Container from "../../../components/common/Container";

// Create the initial traveller objects based on the selected counts.
function createTravellers(adults, children) {
    return [
        ...Array.from({ length: adults }, (_, index) => ({
            id: `adult-${index + 1}`,
            first_name: "",
            last_name: "",
            age: 30,
            traveller_type: "adult",
            gender: "prefer_not_to_say",
            nationality: "",
            passport_number: "",
            visa_required: false,
        })),

        ...Array.from({ length: children }, (_, index) => ({
            id: `child-${index + 1}`,
            first_name: "",
            last_name: "",
            age: 8,
            traveller_type: "child",
            gender: "prefer_not_to_say",
            nationality: "",
            passport_number: "",
            visa_required: false,
        })),
    ];
}

// Safely read traveller counts from the URL.
function readCount(value, fallback, min, max) {
    const parsed = Number.parseInt(value ?? "", 10);

    if (!Number.isFinite(parsed)) {
        return fallback;
    }

    return Math.min(max, Math.max(min, parsed));
}

// Format monetary amounts.
function formatMoney(amount, currency = "USD") {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
    }).format(Number(amount ?? 0));
}

// Format departure dates.
function formatDepartureDate(value) {
    if (!value) return "Date unavailable";

    const dateValue = String(value);

    // Handle both YYYY-MM-DD and full ISO date strings.
    const date = new Date(
        /^\d{4}-\d{2}-\d{2}$/.test(dateValue)
            ? `${dateValue}T00:00:00`
            : dateValue,
    );

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return date.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
    });
}

// Get today's date in YYYY-MM-DD format.
function getTodayDate() {
    return new Date(
        Date.now() - new Date().getTimezoneOffset() * 60000,
    )
        .toISOString()
        .slice(0, 10);
}

export default function BookingPage() {
    const { slug } = useParams();
    const [searchParams] = useSearchParams();

    const {
        package: pkg,
        loading,
        error,
        refetch,
    } = usePackage(slug);

    // Read selections made on the package-detail page.
    const initialAdults = readCount(
        searchParams.get("adults"),
        1,
        1,
        100,
    );

    const initialChildren = readCount(
        searchParams.get("children"),
        0,
        0,
        100 - initialAdults,
    );

    const [adults] = useState(initialAdults);
    const [children] = useState(initialChildren);

    const [departureId, setDepartureId] = useState(
        searchParams.get("departure_id") || "custom",
    );

    const [customStartDate, setCustomStartDate] = useState("");
    const [specialRequests, setSpecialRequests] = useState("");

    const [customer, setCustomer] = useState({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        country: "",
    });

    const [travellers, setTravellers] = useState(() =>
        createTravellers(initialAdults, initialChildren),
    );

    // Payment states.
    const [paymentMethod, setPaymentMethod] = useState("");
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [paymentError, setPaymentError] = useState("");
    const [manualPayment, setManualPayment] = useState(null);
    const [proofSubmitted, setProofSubmitted] = useState(false);

    // Booking states.
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const [fieldErrors, setFieldErrors] = useState([]);
    const [confirmation, setConfirmation] = useState(null);

    // Loading state.
    if (loading) {
        return (
            <div className="min-h-screen bg-page-bg py-24">
                <Loading
                    message="Preparing your booking..."
                    size="lg"
                />
            </div>
        );
    }

    // Error state.
    if (error) {
        return (
            <div className="min-h-screen bg-page-bg py-24">
                <Container>
                    <ErrorMessage
                        message={error}
                        onRetry={refetch}
                    />
                </Container>
            </div>
        );
    }

    // Package not found.
    if (!pkg) {
        return (
            <div className="min-h-screen bg-page-bg py-24">
                <Container>
                    <p className="text-text-secondary">
                        Package not found.
                    </p>

                    <Link
                        to="/packages"
                        className="mt-4 inline-block font-semibold text-brand-blue"
                    >
                        Browse packages
                    </Link>
                </Container>
            </div>
        );
    }

    const departures = pkg.departures || [];

    // Find the selected departure.
    const departure =
        departureId !== "custom"
            ? departures.find(
                  (item) => String(item.id) === String(departureId),
              ) || null
            : null;

    const currency = pkg.currency || "USD";

    // Update an individual traveller.
    function updateTraveller(index, updatedTraveller) {
        setTravellers((current) =>
            current.map((traveller, travellerIndex) =>
                travellerIndex === index
                    ? updatedTraveller
                    : traveller,
            ),
        );
    }

    // Initiate the selected payment method after booking creation.
    async function handlePayment(bookingData) {
        if (!paymentMethod) {
            setPaymentError("Please select a payment method.");
            return;
        }

        setPaymentLoading(true);
        setPaymentError("");

        try {
            // -------------------------------------
            // Manual payment: Bank Transfer / WU
            // -------------------------------------
            if (
                paymentMethod === "bank_transfer" ||
                paymentMethod === "western_union"
            ) {
                const result = await createManualPayment({
                    booking_reference: bookingData.booking_reference,
                    payment_method: paymentMethod,
                });

                if (!result?.success || !result?.data) {
                    throw new Error(
                        result?.message ||
                            "Unable to create manual payment.",
                    );
                }

                setManualPayment(result.data);
                setProofSubmitted(false);

                return;
            }

            // -------------------------------------
            // Online payment: eSewa / Khalti
            // -------------------------------------
            const frontendUrl = window.location.origin;

            const result = await initiatePayment({
                booking_reference: bookingData.booking_reference,
                gateway: paymentMethod,
                success_url: `${frontendUrl}/payment/success`,
                cancel_url: `${frontendUrl}/payment/failed?booking_reference=${encodeURIComponent(
                    bookingData.booking_reference
                )}`,
            });

            if (!result?.success || !result?.data) {
                throw new Error(
                    result?.message ||
                        "Unable to initialize payment.",
                );
            }

            const paymentData = result.data;

            // -------------------------------------
            // eSewa payment
            // -------------------------------------
            if (paymentMethod === "esewa") {
                if (
                    !paymentData.payment_url ||
                    !paymentData.form_data
                ) {
                    throw new Error(
                        "Invalid eSewa checkout information.",
                    );
                }

                const form = document.createElement("form");

                form.method = "POST";
                form.action = paymentData.payment_url;
                form.style.display = "none";

                Object.entries(paymentData.form_data).forEach(
                    ([key, value]) => {
                        const input = document.createElement("input");

                        input.type = "hidden";
                        input.name = key;
                        input.value = String(value ?? "");

                        form.appendChild(input);
                    },
                );

                document.body.appendChild(form);
                form.submit();

                return;
            }

            // -------------------------------------
            // Khalti payment
            // -------------------------------------
            if (paymentMethod === "khalti") {
                if (!paymentData.payment_url) {
                    throw new Error(
                        "Khalti checkout URL was not returned.",
                    );
                }

                window.location.assign(paymentData.payment_url);

                return;
            }

            throw new Error("Unsupported payment method.");
        } catch (err) {
            setPaymentError(
                err.response?.data?.message ||
                    err.message ||
                    "Unable to process your payment. Please try again.",
            );
        } finally {
            setPaymentLoading(false);
        }
    }

    // Create the booking and then initiate payment.
    async function handleSubmit(event) {
        event.preventDefault();

        setPaymentError("");
        setSubmitError("");
        setFieldErrors([]);

        if (!departure && !customStartDate) {
            setSubmitError(
                "Please choose your preferred start date.",
            );
            return;
        }

        if (!paymentMethod) {
            setSubmitError("Please select a payment method.");
            return;
        }

        setSubmitting(true);

        const payload = {
            customer: {
                first_name: customer.first_name.trim(),
                last_name: customer.last_name.trim(),
                email: customer.email.trim(),
                phone: customer.phone.trim(),
                country: customer.country.trim(),
            },

            booking: {
                package_id: Number(pkg.id),
                package_departure_id: departure
                    ? Number(departure.id)
                    : null,
                custom_start_date: departure
                    ? null
                    : customStartDate,
                currency,
                special_requests:
                    specialRequests.trim() || null,
            },

            travellers: travellers.map((traveller) => ({
                first_name: traveller.first_name.trim(),
                last_name: traveller.last_name.trim(),
                age: Number(traveller.age),
                traveller_type: traveller.traveller_type,
                gender: traveller.gender,
                nationality: traveller.nationality.trim(),
                passport_number:
                    traveller.passport_number.trim() || null,
                visa_required: traveller.visa_required,
            })),
        };

        try {
            const result = await createBooking(payload);

            if (!result?.success || !result?.data) {
                throw new Error(
                    result?.message ||
                        "Unable to create your booking.",
                );
            }

            // Save the booking confirmation first.
            // This allows payment retry without creating another booking.
            setConfirmation(result.data);

            // Immediately initiate the selected payment method.
            await handlePayment(result.data);
        } catch (err) {
            const responseData = err.response?.data;

            setSubmitError(
                responseData?.message ||
                    err.message ||
                    "Something went wrong while creating your booking.",
            );

            if (responseData?.errors) {
                setFieldErrors(
                    Object.values(responseData.errors).flat(),
                );
            }
        } finally {
            setSubmitting(false);
        }
    }

    // -------------------------------------
    // Confirmation screen
    // -------------------------------------
    if (confirmation) {
        const displayedPaymentStatus = proofSubmitted
            ? "Awaiting verification"
            : manualPayment?.status ||
              confirmation.payment?.status ||
              confirmation.payment_status ||
              "Pending";

        return (
            <main className="min-h-screen bg-page-bg py-12 md:py-20">
                <Container>
                    <section className="mx-auto max-w-2xl rounded-2xl border border-border bg-surface p-6 text-center shadow-sm md:p-10">

                        {/* Booking success icon */}
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700">
                            ✓
                        </div>

                        <p className="mt-5 text-sm font-semibold uppercase tracking-wider text-emerald-700">
                            Booking created
                        </p>

                        <h1 className="mt-2 text-2xl font-bold text-deep-navy md:text-3xl">
                            Thank you for your booking request!
                        </h1>

                        {/* Confirmation message */}
                        <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                            Your booking has been created successfully.
                            {manualPayment
                                ? " Follow the payment instructions below."
                                : paymentLoading
                                  ? " Preparing your selected payment method..."
                                  : paymentError
                                    ? " Your payment could not be initialized. You can retry below."
                                    : proofSubmitted
                                      ? " Your payment proof has been submitted for review."
                                      : " Your payment process has been started."}
                        </p>

                        {/* Payment initialization error */}
                        {paymentError && (
                            <div
                                role="alert"
                                className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
                            >
                                <p className="font-semibold">
                                    Payment could not be processed
                                </p>

                                <p className="mt-1">
                                    {paymentError}
                                </p>

                                <button
                                    type="button"
                                    onClick={() =>
                                        handlePayment(confirmation)
                                    }
                                    disabled={paymentLoading}
                                    className="mt-4 rounded-lg bg-primary-btn px-5 py-2.5 font-semibold text-white transition hover:bg-btn-hover disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {paymentLoading
                                        ? "Please wait..."
                                        : "Retry Payment"}
                                </button>
                            </div>
                        )}

                        {/* Payment loading */}
                        {paymentLoading && (
                            <div className="mt-5 rounded-xl bg-light-accent p-4 text-center text-sm text-deep-navy">
                                Preparing your payment. Please wait...
                            </div>
                        )}

                        {/* Manual payment instructions and proof upload */}
                        {manualPayment && !proofSubmitted && (
                            <div className="mt-7 border-t border-border pt-7 text-left">
                                <h2 className="text-xl font-bold text-deep-navy">
                                    Complete Your Manual Payment
                                </h2>

                                <p className="mt-2 text-sm text-text-secondary">
                                    Follow the payment instructions and submit your payment proof.
                                </p>

                                <div className="mt-5">
                                    <ManualPaymentForm
                                        bookingReference={
                                            confirmation.booking_reference
                                        }
                                        payment={manualPayment}
                                        onProofSubmitted={() =>
                                            setProofSubmitted(true)
                                        }
                                    />
                                </div>
                            </div>
                        )}

                        {/* Proof submission confirmation */}
                        {proofSubmitted && (
                            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-left">
                                <h3 className="font-semibold text-emerald-800">
                                    Payment proof submitted successfully
                                </h3>

                                <p className="mt-2 text-sm leading-6 text-emerald-700">
                                    Your payment is awaiting verification by our team.
                                    Your booking will be confirmed after the payment is approved.
                                </p>

                                <p className="mt-3 text-sm text-emerald-800">
                                    Payment reference:{" "}
                                    <strong>
                                        {manualPayment?.payment_reference}
                                    </strong>
                                </p>
                            </div>
                        )}

                        {/* Booking summary */}
                        <div className="mt-7 rounded-xl bg-light-accent p-5 text-left">
                            <div className="flex flex-wrap justify-between gap-2">
                                <span className="text-sm text-text-secondary">
                                    Booking reference
                                </span>

                                <span className="font-bold text-deep-navy">
                                    {confirmation.booking_reference}
                                </span>
                            </div>

                            <div className="mt-4 space-y-3 border-t pt-4">
                                <div className="flex justify-between">
                                    <span>Subtotal</span>

                                    <span>
                                        {formatMoney(
                                            confirmation.subtotal,
                                            confirmation.currency,
                                        )}
                                    </span>
                                </div>

                                <div className="flex justify-between">
                                    <span>Discount</span>

                                    <span>
                                        -
                                        {formatMoney(
                                            confirmation.discount_amount,
                                            confirmation.currency,
                                        )}
                                    </span>
                                </div>

                                <div className="flex justify-between border-t pt-3 font-semibold">
                                    <span>Total</span>

                                    <span>
                                        {formatMoney(
                                            confirmation.total_amount,
                                            confirmation.currency,
                                        )}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-3 flex flex-wrap justify-between gap-2">
                                <span className="text-sm text-text-secondary">
                                    Payment status
                                </span>

                                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold capitalize text-amber-800">
                                    {displayedPaymentStatus}
                                </span>
                            </div>
                        </div>

                        <p className="mt-5 text-sm text-text-secondary">
                            Keep your booking reference for future communication.
                        </p>

                        {/* Confirmation actions */}
                        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                            <Link
                                to="/packages"
                                className="inline-flex items-center justify-center rounded-xl border border-border px-6 py-3 text-sm font-semibold text-deep-navy transition hover:bg-light-accent"
                            >
                                Explore More Packages
                            </Link>
                        </div>
                    </section>
                </Container>
            </main>
        );
    }

    // -------------------------------------
    // Booking form
    // -------------------------------------
    return (
        <main className="min-h-screen bg-page-bg pb-16 pt-8 md:pt-12">
            <Container>
                <Link
                    to={`/packages/${pkg.slug}`}
                    className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-text-secondary transition hover:text-brand-blue"
                >
                    ← Back to package
                </Link>

                <div className="mb-8">
                    <p className="text-sm font-semibold uppercase tracking-wider text-brand-blue">
                        Your adventure starts here
                    </p>

                    <h1 className="mt-2 text-3xl font-bold tracking-tight text-deep-navy md:text-4xl">
                        Complete Your Booking
                    </h1>

                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-secondary md:text-base">
                        Enter your contact information and the details of each traveller.
                        Your final price will be calculated by our booking system.
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">

                        {/* Main booking form */}
                        <div className="space-y-6 lg:col-span-2">

                            {/* Customer information */}
                            <CustomerForm
                                customer={customer}
                                onChange={setCustomer}
                            />

                            {/* Traveller information */}
                            <TravellerList
                                travellers={travellers}
                                onChange={updateTraveller}
                            />

                            {/* Trip preferences */}
                            <section className="rounded-2xl border border-border bg-surface p-5 shadow-xs md:p-6">
                                <h2 className="text-lg font-bold text-deep-navy">
                                    Trip Preferences
                                </h2>

                                {departures.length > 0 ? (
                                    <div className="mt-4">
                                        <label className="text-sm font-medium text-deep-navy">
                                            Select Departure *

                                            <select
                                                value={departureId}
                                                onChange={(event) => {
                                                    setDepartureId(
                                                        event.target.value,
                                                    );
                                                    setCustomStartDate("");
                                                }}
                                                required
                                                className="mt-1 w-full rounded-lg border border-border bg-page-bg px-3 py-2.5 text-sm text-deep-navy outline-none focus:border-brand-blue"
                                            >
                                                <option value="custom">
                                                    Request a custom date
                                                </option>

                                                {departures.map((item) => (
                                                    <option
                                                        key={item.id}
                                                        value={String(item.id)}
                                                    >
                                                        {formatDepartureDate(
                                                            item.start_date,
                                                        )}
                                                    </option>
                                                ))}
                                            </select>
                                        </label>
                                    </div>
                                ) : null}

                                {/* Custom date input */}
                                {!departure && (
                                    <div className="mt-4">
                                        <label className="text-sm font-medium text-deep-navy">
                                            Preferred Start Date *

                                            <input
                                                type="date"
                                                value={customStartDate}
                                                onChange={(event) =>
                                                    setCustomStartDate(
                                                        event.target.value,
                                                    )
                                                }
                                                min={getTodayDate()}
                                                required
                                                className="mt-1 w-full rounded-lg border border-border bg-page-bg px-3 py-2.5 text-sm text-deep-navy outline-none focus:border-brand-blue"
                                            />
                                        </label>

                                        <p className="mt-2 text-xs text-text-secondary">
                                            This is a requested start date, not a confirmed departure.
                                        </p>
                                    </div>
                                )}

                                {/* Special requests */}
                                <label className="mt-5 block text-sm font-medium text-deep-navy">
                                    Special Requests

                                    <textarea
                                        value={specialRequests}
                                        onChange={(event) =>
                                            setSpecialRequests(
                                                event.target.value,
                                            )
                                        }
                                        maxLength={1000}
                                        rows={4}
                                        placeholder="Dietary requirements, accessibility needs, or other trip requests..."
                                        className="mt-1 w-full rounded-lg border border-border bg-page-bg px-3 py-2.5 text-sm text-deep-navy outline-none focus:border-brand-blue"
                                    />
                                </label>
                            </section>

                            {/* Payment method selection */}
                            <PaymentMethodSelector
                                selectedMethod={paymentMethod}
                                onMethodChange={(method) => {
                                    setPaymentMethod(method);
                                    setSubmitError("");
                                    setPaymentError("");
                                }}
                                disabled={submitting || paymentLoading}
                            />

                            {/* Booking errors */}
                            {submitError && (
                                <div
                                    role="alert"
                                    className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
                                >
                                    <p className="font-semibold">
                                        We couldn't create your booking.
                                    </p>

                                    <p className="mt-1">
                                        {submitError}
                                    </p>

                                    {fieldErrors.length > 0 && (
                                        <ul className="mt-2 list-inside list-disc space-y-1">
                                            {fieldErrors.map(
                                                (message, index) => (
                                                    <li
                                                        key={`${message}-${index}`}
                                                    >
                                                        {message}
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    )}
                                </div>
                            )}

                            {/* Submit booking */}
                            <button
                                type="submit"
                                disabled={submitting || paymentLoading}
                                className="w-full rounded-xl bg-primary-btn px-6 py-3.5 text-sm font-semibold text-white shadow-xs transition hover:bg-btn-hover disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                            >
                                {submitting
                                    ? "Creating Booking..."
                                    : paymentLoading
                                      ? "Preparing Payment..."
                                      : "Confirm Booking & Continue to Payment"}
                            </button>

                            <p className="text-xs leading-relaxed text-text-secondary">
                                Your booking will be created first. You will then continue to your selected payment method.
                            </p>
                        </div>

                        {/* Booking summary sidebar */}
                        <div className="lg:sticky lg:top-6">
                            <BookingSummary
                                pkg={pkg}
                                adults={adults}
                                children={children}
                                departure={departure}
                                customStartDate={customStartDate}
                            />
                        </div>
                    </div>
                </form>
            </Container>
        </main>
    );
}
