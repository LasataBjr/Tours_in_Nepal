import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";

import { contactInquiryService } from "../../contact/services/contactInquiryService";
import ContactInquiryStatusBadge from "../../contact/components/ContactInquiryStatusBadge";

export default function RecentContactInquiries({ onTotalChange }) {
    const [inquiries, setInquiries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchRecentInquiries() {
            try {
                setLoading(true);
                setError("");

                const response = await contactInquiryService.getAll({
                    per_page: 5,
                });

                const paginator = response.data;
                onTotalChange?.(String(paginator?.total ?? 0));
                setInquiries(paginator?.data ?? []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load recent contact inquiries."
                );
            } finally {
                setLoading(false);
            }
        }

        fetchRecentInquiries();
    }, []);

    return (
        <section className="flex flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
            <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                    <h3 className="text-base font-semibold text-gray-900">
                        Recent Contact Messages
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                        Latest messages from your website
                    </p>
                </div>

                <Link
                    to="/admin/contact-inquiries"
                    className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-blue-600 hover:underline"
                >
                    View all
                    <FiArrowUpRight />
                </Link>
            </div>

            {loading ? (
                <p className="py-6 text-center text-sm text-gray-500">
                    Loading inquiries...
                </p>
            ) : error ? (
                <div className="py-6 text-center">
                    <p className="text-sm text-red-600">{error}</p>
                    <p className="mt-1 text-xs text-gray-500">
                        Check your admin API connection.
                    </p>
                </div>
            ) : inquiries.length === 0 ? (
                <p className="py-6 text-center text-sm text-gray-500">
                    No contact inquiries found.
                </p>
            ) : (
                <div className="divide-y divide-gray-100">
                    {inquiries.slice(0, 3).map((item) => (
                        <div
                            key={item.id}
                            className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-gray-900">
                                    {item.name}
                                </p>

                                <p className="mt-1 truncate text-xs text-gray-500">
                                    {item.subject}
                                </p>

                                <p className="mt-1 text-xs text-gray-400">
                                    {item.created_at
                                        ? new Date(item.created_at).toLocaleDateString()
                                        : ""}
                                </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-3">
                                <ContactInquiryStatusBadge
                                    status={item.status}
                                />

                                <Link
                                    to={`/admin/contact-inquiries/${item.id}`}
                                    className="rounded-lg border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                >
                                    Open
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}