
import { useCallback, useEffect, useState } from "react";
import { contactInquiryService } from "../services/contactInquiryService";
import ContactInquiryFilters from "../components/ContactInquiryFilters";
import ContactInquiryTable from "../components/ContactInquiryTable";

export default function ContactInquiryIndex() {
    const [inquiries, setInquiries] = useState([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [page, setPage] = useState(1);

    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    const loadInquiries = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await contactInquiryService.getAll({
                search,
                status,
                page,
            });

            // Laravel returns the paginator inside response.data.
            const paginator = response.data;

            setInquiries(paginator?.data ?? []);
            setPagination({
                current_page: paginator?.current_page ?? 1,
                last_page: paginator?.last_page ?? 1,
                total: paginator?.total ?? 0,
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to load contact inquiries."
            );
        } finally {
            setLoading(false);
        }
    }, [search, status, page]);

    useEffect(() => {
        loadInquiries();
    }, [loadInquiries]);

    const handleSearchChange = (value) => {
        setSearch(value);
        setPage(1);
    };

    const handleStatusFilter = (value) => {
        setStatus(value);
        setPage(1);
    };

    const handleStatusUpdate = async (id, newStatus) => {
        setUpdatingId(id);
        setError("");

        try {
            await contactInquiryService.updateStatus(id, newStatus);
            await loadInquiries();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to update inquiry status."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <section className="space-y-6 p-4 md:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Contact Inquiries
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage messages received through your website.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={loadInquiries}
                    disabled={loading}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
                >
                    Refresh
                </button>
            </div>

            <ContactInquiryFilters
                search={search}
                status={status}
                onSearchChange={handleSearchChange}
                onStatusChange={handleStatusFilter}
            />

            {error && (
                <div
                    role="alert"
                    className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                    <p>{error}</p>
                    <button
                        type="button"
                        onClick={loadInquiries}
                        className="font-semibold underline"
                    >
                        Retry
                    </button>
                </div>
            )}

            {loading ? (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
                    Loading contact inquiries...
                </div>
            ) : (
                <>
                    <ContactInquiryTable
                        inquiries={inquiries}
                        updatingId={updatingId}
                        onStatusChange={handleStatusUpdate}
                    />

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-slate-500">
                            {pagination.total} total inquiries
                            {" · "}
                            Page {pagination.current_page} of{" "}
                            {pagination.last_page}
                        </p>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() =>
                                    setPage(pagination.current_page - 1)
                                }
                                disabled={
                                    loading || pagination.current_page <= 1
                                }
                                className="rounded-lg border border-slate-300 px-4 py-2 text-sm disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    setPage(pagination.current_page + 1)
                                }
                                disabled={
                                    loading ||
                                    pagination.current_page >= pagination.last_page
                                }
                                className="rounded-lg border border-slate-300 px-4 py-2 text-sm disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </>
            )}
        </section>
    );
}
