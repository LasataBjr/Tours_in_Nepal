
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { contactInquiryService } from "../services/contactInquiryService";
import ContactInquiryStatusBadge from "../components/ContactInquiryStatusBadge";

const STATUSES = ["new", "read", "replied", "closed"];

export default function ContactInquiryShow() {
    const { id } = useParams();

    const [inquiry, setInquiry] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function loadInquiry() {
            setLoading(true);
            setError("");

            try {
                const response = await contactInquiryService.getById(id);

                if (!cancelled) {
                    setInquiry(response.data);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                        err.message ||
                        "Failed to load inquiry."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadInquiry();

        return () => {
            cancelled = true;
        };
    }, [id]);

    const handleStatusChange = async (event) => {
        const newStatus = event.target.value;

        setSaving(true);
        setError("");
        setNotice("");

        try {
            const response = await contactInquiryService.updateStatus(
                id,
                newStatus
            );

            setInquiry(response.data);
            setNotice("Inquiry status updated successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to update inquiry status."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="p-6 text-slate-500">Loading inquiry...</div>;
    }

    if (error && !inquiry) {
        return (
            <section className="space-y-4 p-6">
                <p role="alert" className="text-red-600">{error}</p>
                <Link
                    to="/admin/contact-inquiries"
                    className="text-blue-600 hover:underline"
                >
                    Back to inquiries
                </Link>
            </section>
        );
    }

    if (!inquiry) return null;

    return (
        <section className="mx-auto max-w-4xl space-y-6 p-4 md:p-6">
            <Link
                to="/admin/contact-inquiries"
                className="text-sm font-medium text-blue-600 hover:underline"
            >
                ← Back to contact inquiries
            </Link>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Inquiry #{inquiry.id}
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Submitted{" "}
                        {inquiry.created_at
                            ? new Date(inquiry.created_at).toLocaleString()
                            : "—"}
                    </p>
                </div>

                <ContactInquiryStatusBadge status={inquiry.status} />
            </div>

            {error && (
                <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </p>
            )}

            {notice && (
                <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
                    {notice}
                </p>
            )}

            <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-5 md:p-6">
                <div>
                    <h2 className="mb-3 text-lg font-semibold text-slate-900">
                        Customer information
                    </h2>

                    <dl className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <dt className="text-sm text-slate-500">Name</dt>
                            <dd className="mt-1 font-medium">{inquiry.name}</dd>
                        </div>

                        <div>
                            <dt className="text-sm text-slate-500">Email</dt>
                            <dd className="mt-1 break-all">
                                <a
                                    href={`mailto:${inquiry.email}`}
                                    className="text-blue-600 hover:underline"
                                >
                                    {inquiry.email}
                                </a>
                            </dd>
                        </div>

                        <div>
                            <dt className="text-sm text-slate-500">Phone</dt>
                            <dd className="mt-1">{inquiry.phone || "Not provided"}</dd>
                        </div>

                        <div>
                            <dt className="text-sm text-slate-500">Inquiry type</dt>
                            <dd className="mt-1 capitalize">
                                {(inquiry.inquiry_type || "general").replaceAll("_", " ")}
                            </dd>
                        </div>
                    </dl>
                </div>

                <hr className="border-slate-200" />

                <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                        {inquiry.subject}
                    </h2>

                    <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-700">
                        {inquiry.message}
                    </p>
                </div>

                <hr className="border-slate-200" />

                <div className="max-w-sm">
                    <label
                        htmlFor="inquiry-status"
                        className="mb-2 block text-sm font-medium text-slate-700"
                    >
                        Update status
                    </label>

                    <select
                        id="inquiry-status"
                        value={inquiry.status}
                        onChange={handleStatusChange}
                        disabled={saving}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 disabled:opacity-50"
                    >
                        {STATUSES.map((status) => (
                            <option key={status} value={status}>
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                            </option>
                        ))}
                    </select>

                    {saving && (
                        <p className="mt-2 text-sm text-slate-500">
                            Saving status...
                        </p>
                    )}
                </div>
            </div>
        </section>
    );
}
