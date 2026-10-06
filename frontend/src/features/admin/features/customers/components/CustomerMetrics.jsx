import {
    FiDollarSign,
    FiCreditCard,
    FiAlertCircle,
    FiBriefcase,
    FiActivity,
    FiUsers,
} from "react-icons/fi";

export default function CustomerMetrics({ metrics = {} }) {
    const cards = [
        {
            label: "Booking Value",
            value: formatCurrency(metrics.booking_value),
            icon: FiDollarSign,
            iconClass: "bg-blue-50 text-blue-600",
        },
        {
            label: "Paid Amount",
            value: formatCurrency(metrics.paid_amount),
            icon: FiCreditCard,
            iconClass: "bg-emerald-50 text-emerald-600",
        },
        {
            label: "Outstanding",
            value: formatCurrency(metrics.outstanding_amount),
            icon: FiAlertCircle,
            iconClass: "bg-amber-50 text-amber-600",
        },
        {
            label: "Bookings",
            value: metrics.total_bookings_count ?? 0,
            icon: FiBriefcase,
            iconClass: "bg-violet-50 text-violet-600",
        },
        {
            label: "Payments",
            value: metrics.total_payments_count ?? 0,
            icon: FiActivity,
            iconClass: "bg-rose-50 text-rose-600",
        },
        {
            label: "Travellers",
            value: metrics.total_travellers ?? 0,
            icon: FiUsers,
            iconClass: "bg-cyan-50 text-cyan-600",
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {cards.map((card) => {
                const Icon = card.icon;

                return (
                    <div
                        key={card.label}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                    {card.label}
                                </p>

                                <p className="mt-2 text-xl font-bold text-slate-800">
                                    {card.value}
                                </p>
                            </div>

                            <div
                                className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.iconClass}`}
                            >
                                <Icon className="text-lg" />
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

function formatCurrency(value) {
    const amount = Number(value || 0);

    return `$${amount.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}