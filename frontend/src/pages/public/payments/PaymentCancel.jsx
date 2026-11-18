import { useSearchParams, useNavigate } from "react-router-dom";

export default function PaymentCancel() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const bookingReference = searchParams.get("booking_reference");

    // eSewa returns ?data=...
    const esewaData = searchParams.get("data");

    // Khalti returns ?pidx=... or Laravel passes ?payment_reference=...
    const khaltiPidx = searchParams.get("pidx");
    const paymentRef = searchParams.get("payment_reference");
    
    // Status can come from Khalti URL, Laravel redirect, or reason param
    const status = searchParams.get("status") || searchParams.get("message") || searchParams.get("reason");

    // Identify gateway
    const gateway = (khaltiPidx || paymentRef) ? "Khalti" : esewaData ? "eSewa" : null;

    const handleRetry = () => {
        if (!bookingReference) {
            console.error("Booking reference is missing from the payment cancellation URL.");
            return;
        }

        navigate(
            `/payment/retry/${encodeURIComponent(bookingReference)}`
        );
    };

    // Construct best available reference label
    const activeRef = paymentRef || khaltiPidx;

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
            <div className="w-full max-w-lg rounded-xl bg-white p-8 text-center shadow">

                {/* Icon */}
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 font-bold text-xl">
                    ✕
                </div>

                {/* Title */}
                <h1 className="mb-3 text-2xl font-bold text-red-700">
                    Payment Not Completed
                </h1>

                {/* Message */}
                <p className="mb-4 text-slate-600">
                    {gateway
                        ? `Your ${gateway} payment was not completed or was canceled.`
                        : "Your payment was not completed."}
                </p>

                {/* Status / Reason */}
                {status && (
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Status: {status.replace(/_/g, ' ')}
                    </p>
                )}

                {/* Reference ID */}
                {(activeRef || esewaData) && (
                    <p className="text-sm text-slate-500 font-mono bg-slate-100 py-1.5 px-3 rounded inline-block">
                        {activeRef
                            ? `Reference: ${activeRef}`
                            : "eSewa Payment Session"}
                    </p>
                )}

                {/* Booking Reference */}
                {bookingReference && (
                    <p className="mt-3 text-sm text-slate-500">
                        Booking Reference: {bookingReference}
                    </p>
                )}

                {/* Booking message */}
                <p className="mt-4 text-sm text-slate-500">
                    Your booking has not been confirmed.
                </p>

                {/* Actions */}
                <div className="mt-6 flex justify-center gap-3">
                    <button
                        onClick={handleRetry}
                        className="rounded-lg bg-slate-800 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700"
                    >
                        Try Payment Again
                    </button>

                    <button
                        onClick={() => navigate("/")}
                        className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        </div>
    );
}