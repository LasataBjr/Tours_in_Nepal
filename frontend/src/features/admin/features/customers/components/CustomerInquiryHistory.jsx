import {
    FiMessageSquare,
    FiCalendar,
    FiMap,
} from "react-icons/fi";

export default function CustomerInquiryHistory({
    inquiries = [],
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                        <FiMessageSquare />
                    </div>

                    <div>
                        <h2 className="font-semibold text-slate-800">
                            Custom Trip Inquiries
                        </h2>

                        <p className="text-sm text-slate-500">
                            Custom travel requests from this customer
                        </p>
                    </div>
                </div>

                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    {inquiries.length}
                </span>
            </div>

            {inquiries.length === 0 ? (
                <div className="px-6 py-12 text-center text-sm text-slate-400">
                    No custom trip inquiries found.
                </div>
            ) : (
                <div className="divide-y divide-slate-100">
                    {inquiries.map((inquiry) => (
                        <div
                            key={inquiry.id}
                            className="px-6 py-4"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="font-semibold text-slate-800">
                                        {inquiry.package_title ||
                                            "Custom Trip Request"}
                                    </p>

                                    <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-400">
                                        {inquiry.travel_date && (
                                            <span className="flex items-center gap-1.5">
                                                <FiCalendar />
                                                {formatDate(
                                                    inquiry.travel_date
                                                )}
                                            </span>
                                        )}

                                        {inquiry.budget != null && (
                                            <span className="flex items-center gap-1.5">
                                                <FiMap />
                                                {inquiry.budget_currency ||
                                                    "USD"}{" "}
                                                {Number(
                                                    inquiry.budget
                                                ).toLocaleString()}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <StatusBadge status={inquiry.status} />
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
        pending: "bg-amber-50 text-amber-700",
        contacted: "bg-blue-50 text-blue-700",
        confirmed: "bg-emerald-50 text-emerald-700",
        cancelled: "bg-rose-50 text-rose-700",
        completed: "bg-slate-100 text-slate-600",
    };

    return (
        <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${
                styles[status] || "bg-slate-100 text-slate-600"
            }`}
        >
            {status || "unknown"}
        </span>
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