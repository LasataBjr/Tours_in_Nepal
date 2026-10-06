import {
    FiCreditCard,
    FiCheckCircle,
    FiClock,
    FiXCircle,
} from "react-icons/fi";

export default function CustomerPaymentHistory({
    payments = [],
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                        <FiCreditCard />
                    </div>

                    <div>
                        <h2 className="font-semibold text-slate-800">
                            Payment History
                        </h2>

                        <p className="text-sm text-slate-500">
                            Customer payment activity
                        </p>
                    </div>
                </div>

                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    {payments.length}
                </span>
            </div>

            {payments.length === 0 ? (
                <div className="px-6 py-12 text-center text-sm text-slate-400">
                    No payment records found.
                </div>
            ) : (
                <div className="divide-y divide-slate-100">
                    {payments.map((payment) => (
                        <div
                            key={payment.id}
                            className="flex items-center justify-between gap-4 px-6 py-4"
                        >
                            <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                                    <FiCreditCard />
                                </div>

                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-slate-700">
                                        {payment.payment_reference ||
                                            `Payment #${payment.id}`}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-400">
                                        {payment.gateway || "Payment Gateway"}
                                    </p>
                                </div>
                            </div>

                            <div className="text-right">
                                <p className="text-sm font-semibold text-slate-700">
                                    {payment.currency || "USD"}{" "}
                                    {Number(
                                        payment.amount || 0
                                    ).toLocaleString()}
                                </p>

                                <PaymentStatus
                                    status={payment.status}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function PaymentStatus({ status }) {
    const config = {
        completed: {
            icon: FiCheckCircle,
            className: "text-emerald-600",
        },
        pending: {
            icon: FiClock,
            className: "text-amber-600",
        },
        failed: {
            icon: FiXCircle,
            className: "text-rose-600",
        },
        cancelled: {
            icon: FiXCircle,
            className: "text-slate-500",
        },
    };

    const current = config[status] || {
        icon: FiClock,
        className: "text-slate-500",
    };

    const Icon = current.icon;

    return (
        <span
            className={`mt-1 inline-flex items-center gap-1 text-[11px] font-semibold capitalize ${current.className}`}
        >
            <Icon />
            {status || "unknown"}
        </span>
    );
}