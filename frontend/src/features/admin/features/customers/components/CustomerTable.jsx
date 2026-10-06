import {
    FiEye,
    FiEdit3,
    FiMail,
    FiPhone,
    FiMapPin,
    FiUsers,
} from "react-icons/fi";

export default function CustomerTable({
    customers = [],
    loading = false,
    onView,
    onEdit,
}) {
    if (loading) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white">
                <div className="flex items-center justify-center py-16">
                    <div className="flex items-center gap-3 text-sm text-slate-500">
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
                        Loading customers...
                    </div>
                </div>
            </div>
        );
    }

    if (!customers.length) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
                    <FiUsers className="text-2xl text-slate-400" />
                </div>

                <h3 className="mt-4 text-base font-semibold text-slate-800">
                    No customers found
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                    Customers will appear here when they make bookings or inquiries.
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[850px]">
                    <thead>
                        <tr className="border-b border-slate-200 bg-slate-50">
                            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Customer
                            </th>

                            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Contact
                            </th>

                            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Country
                            </th>

                            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Joined
                            </th>

                            <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Actions
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {customers.map((customer) => (
                            <tr
                                key={customer.id}
                                className="transition hover:bg-slate-50/80"
                            >
                                {/* Customer */}
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-600">
                                            {getInitials(customer.name)}
                                        </div>

                                        <div>
                                            <p className="font-semibold text-slate-800">
                                                {customer.name || "Unnamed Customer"}
                                            </p>

                                            <p className="mt-0.5 text-xs text-slate-400">
                                                Customer #{customer.id}
                                            </p>
                                        </div>
                                    </div>
                                </td>

                                {/* Contact */}
                                <td className="px-6 py-4">
                                    <div className="space-y-1.5">
                                        {customer.email && (
                                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                                <FiMail className="text-slate-400" />
                                                <span>{customer.email}</span>
                                            </div>
                                        )}

                                        {customer.phone && (
                                            <div className="flex items-center gap-2 text-xs text-slate-500">
                                                <FiPhone className="text-slate-400" />
                                                <span>{customer.phone}</span>
                                            </div>
                                        )}
                                    </div>
                                </td>

                                {/* Country */}
                                <td className="px-6 py-4">
                                    {customer.country ? (
                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <FiMapPin className="text-slate-400" />
                                            {customer.country}
                                        </div>
                                    ) : (
                                        <span className="text-sm text-slate-400">
                                            —
                                        </span>
                                    )}
                                </td>

                                {/* Date */}
                                <td className="px-6 py-4">
                                    <span className="text-sm text-slate-600">
                                        {formatDate(customer.created_at)}
                                    </span>
                                </td>

                                {/* Actions */}
                                <td className="px-6 py-4">
                                    <div className="flex justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() => onView(customer)}
                                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                                            title="View customer"
                                        >
                                            <FiEye />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => onEdit(customer)}
                                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-600"
                                            title="Edit customer"
                                        >
                                            <FiEdit3 />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function getInitials(name = "") {
    const words = name.trim().split(/\s+/);

    if (!words.length || !words[0]) {
        return "?";
    }

    if (words.length === 1) {
        return words[0].substring(0, 2).toUpperCase();
    }

    return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}