import {
    FiBriefcase,
    FiCalendar,
    FiChevronRight,
} from "react-icons/fi";

export default function CustomerBookingHistory({
    bookings = [],
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                        <FiBriefcase />
                    </div>

                    <div>
                        <h2 className="font-semibold text-slate-800">
                            Booking History
                        </h2>

                        <p className="text-sm text-slate-500">
                            Customer's travel bookings
                        </p>
                    </div>
                </div>

                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    {bookings.length}
                </span>
            </div>

            {bookings.length === 0 ? (
                <EmptyState message="No bookings found for this customer." />
            ) : (
                <div className="divide-y divide-slate-100">
                    {bookings.map((booking) => (
                        <div
                            key={booking.id}
                            className="flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-slate-50"
                        >
                            <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                                    <FiBriefcase />
                                </div>

                                <div className="min-w-0">
                                    <p className="font-semibold text-slate-800">
                                        {booking.booking_reference}
                                    </p>

                                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                                        <FiCalendar />
                                        {formatDate(booking.created_at)}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="hidden text-right sm:block">
                                    <p className="text-sm font-semibold text-slate-700">
                                        {booking.currency || "USD"}{" "}
                                        {Number(
                                            booking.total_amount || 0
                                        ).toLocaleString()}
                                    </p>

                                    <StatusBadge status={booking.status} />
                                </div>

                                <FiChevronRight className="text-slate-300" />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function StatusBadge({ status }) {
    const styles = {
        confirmed: "bg-emerald-50 text-emerald-700",
        pending: "bg-amber-50 text-amber-700",
        cancelled: "bg-rose-50 text-rose-700",
        completed: "bg-blue-50 text-blue-700",
    };

    return (
        <span
            className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${
                styles[status] || "bg-slate-100 text-slate-600"
            }`}
        >
            {status || "unknown"}
        </span>
    );
}

function EmptyState({ message }) {
    return (
        <div className="px-6 py-12 text-center text-sm text-slate-400">
            {message}
        </div>
    );
}

function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}