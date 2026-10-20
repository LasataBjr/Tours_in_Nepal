import { Link } from "react-router-dom";
import ContactInquiryStatusBadge from "./ContactInquiryStatusBadge";

const STATUSES = ["new", "read", "replied", "closed"];

function formatDate(value) {
    if (!value) return "—";

    return new Date(value).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

export default function ContactInquiryTable({
    inquiries,
    updatingId,
    onStatusChange,
}) {
    if (inquiries.length === 0) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
                <h3 className="font-semibold text-slate-800">
                    No contact inquiries found
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                    Try a different search or status filter.
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                        <th className="px-4 py-3">Reference</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Subject</th>
                        <th className="px-4 py-3">Type</th>
                        <th className="px-4 py-3">Submitted</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Actions</th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                    {inquiries.map((inquiry) => (
                        <tr key={inquiry.id} className="hover:bg-slate-50">
                            <td className="whitespace-nowrap px-4 py-4 font-medium">
                                #{inquiry.id}
                            </td>

                            <td className="px-4 py-4">
                                <p className="font-medium text-slate-800">
                                    {inquiry.name}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    {inquiry.email}
                                </p>
                            </td>

                            <td className="max-w-[220px] px-4 py-4">
                                <p className="truncate font-medium text-slate-800">
                                    {inquiry.subject}
                                </p>
                            </td>

                            <td className="px-4 py-4 capitalize text-slate-600">
                                {(inquiry.inquiry_type || "general").replaceAll("_", " ")}
                            </td>

                            <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                                {formatDate(inquiry.created_at)}
                            </td>

                            <td className="px-4 py-4">
                                <div className="space-y-2">
                                    <ContactInquiryStatusBadge
                                        status={inquiry.status}
                                    />

                                    <select
                                        aria-label={`Status for inquiry ${inquiry.id}`}
                                        value={inquiry.status}
                                        disabled={updatingId === inquiry.id}
                                        onChange={(event) =>
                                            onStatusChange(
                                                inquiry.id,
                                                event.target.value
                                            )
                                        }
                                        className="block w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs disabled:opacity-50"
                                    >
                                        {STATUSES.map((item) => (
                                            <option key={item} value={item}>
                                                {item.charAt(0).toUpperCase() + item.slice(1)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </td>

                            <td className="px-4 py-4">
                                <Link
                                    to={`/admin/contact-inquiries/${inquiry.id}`}
                                    className="font-medium text-blue-600 hover:underline"
                                >
                                    View details
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}