import { Link, useSearchParams } from "react-router-dom";

export default function PaymentPending() {
    const [searchParams] = useSearchParams();

    const paymentReference = searchParams.get("payment_reference");
    const bookingReference = searchParams.get("booking_reference");

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-16">
            <div className="mx-auto max-w-xl rounded-xl bg-white p-8 text-center shadow-sm">

                {/* Status icon */}
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-amber-100">
                    <svg
                        className="h-10 w-10 text-amber-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                </div>

                <h1 className="mb-3 text-2xl font-bold text-gray-900">
                    Payment Verification Pending
                </h1>

                <p className="mb-6 text-gray-600">
                    Your payment has not yet been confirmed by the payment
                    provider. Please wait while we verify your transaction.
                    Do not make another payment while verification is pending.
                </p>

                {/* References */}
                {(bookingReference || paymentReference) && (
                    <div className="mb-6 rounded-lg bg-gray-50 p-4 text-left">
                        {bookingReference && (
                            <div className="mb-3">
                                <p className="text-sm text-gray-500">
                                    Booking Reference
                                </p>
                                <p className="break-all font-semibold text-gray-900">
                                    {bookingReference}
                                </p>
                            </div>
                        )}

                        {paymentReference && (
                            <div>
                                <p className="text-sm text-gray-500">
                                    Payment Reference
                                </p>
                                <p className="break-all font-semibold text-gray-900">
                                    {paymentReference}
                                </p>
                            </div>
                        )}
                    </div>
                )}

                <p className="mb-6 text-sm text-gray-500">
                    Please keep these reference numbers for your records.
                    If your payment remains unconfirmed, contact our support
                    team with your booking reference.
                </p>

                <Link
                    to="/"
                    className="inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
                >
                    Return to Home
                </Link>
            </div>
        </div>
    );
}