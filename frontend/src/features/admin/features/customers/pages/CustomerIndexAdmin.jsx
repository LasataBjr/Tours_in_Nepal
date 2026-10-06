import { useEffect, useState } from "react";
import {
    FiUsers,
    FiSearch,
    FiRefreshCw,
    FiPlus,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import customerService from "../services/customerService";
import CustomerTable from "../components/CustomerTable";
import { usePageTitle } from "../../../context/PageTitleContext";

export default function CustomerIndexAdmin() {
    usePageTitle('Customers', 'Profiles, bookings and payment history of customers');
    const navigate = useNavigate();

    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");

    const fetchCustomers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await customerService.getCustomers({
                search,
                per_page: 15,
            });

            setCustomers(response.data || []);
        } catch (error) {
            console.error("Customer fetch error:", error);

            setError(
                error?.response?.data?.message ||
                    "Failed to load customers."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchCustomers();
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    const handleView = (customer) => {
        navigate(`/admin/customers/${customer.id}`);
    };

    const handleEdit = (customer) => {
        navigate(`/admin/customers/${customer.id}/edit`);
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div>
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <FiUsers className="text-xl" />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold text-slate-800">
                                Customers
                            </h1>

                            <p className="mt-1 text-sm text-slate-500">
                                Manage customer profiles, bookings and payment history.
                            </p>
                        </div>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={fetchCustomers}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
                >
                    <FiRefreshCw
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* Search */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="relative max-w-xl">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                    <input
                        type="text"
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                        placeholder="Search by name, email or phone..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    />
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    {error}
                </div>
            )}

            {/* Table */}
            <CustomerTable
                customers={customers}
                loading={loading}
                onView={handleView}
                onEdit={handleEdit}
            />
        </div>
    );
}