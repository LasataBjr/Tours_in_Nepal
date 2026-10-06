import { useEffect, useState } from "react";
import {
    FiArrowLeft,
    FiEdit3,
    FiUser,
    FiAlertCircle,
} from "react-icons/fi";
import { useNavigate, useParams } from "react-router-dom";
import customerService from "../services/customerService";
import { usePageTitle } from "../../../context/PageTitleContext";
import CustomerProfile from "../components/CustomerProfile";
import CustomerMetrics from "../components/CustomerMetrics";
import CustomerBookingHistory from "../components/CustomerBookingHistory";
import CustomerPaymentHistory from "../components/CustomerPaymentHistory";
import CustomerInquiryHistory from "../components/CustomerInquiryHistory";

export default function CustomerShow() {
    usePageTitle('Customer Details', 'View customer profile, bookings, payment history and inquiries');
    const { id } = useParams();
    const navigate = useNavigate();

    const [customer, setCustomer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchCustomer = async () => {
            try {
                setLoading(true);
                setError("");

                const response =
                    await customerService.getCustomer(id);

                setCustomer(response.data);
            } catch (error) {
                console.error("Customer details error:", error);

                setError(
                    error?.response?.data?.message ||
                        "Failed to load customer."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchCustomer();
    }, [id]);

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <div className="flex items-center gap-3 text-sm text-slate-500">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
                    Loading customer...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="space-y-4">
                <button
                    type="button"
                    onClick={() => navigate("/admin/customers")}
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800"
                >
                    <FiArrowLeft />
                    Back to Customers
                </button>

                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
                    <div className="flex items-start gap-3">
                        <FiAlertCircle className="mt-0.5 text-rose-600" />

                        <div>
                            <h2 className="font-semibold text-rose-800">
                                Unable to load customer
                            </h2>

                            <p className="mt-1 text-sm text-rose-700">
                                {error}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!customer) return null;

    const { profile, metrics, history } = customer;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div>
                    <button
                        type="button"
                        onClick={() => navigate("/admin/customers")}
                        className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-800"
                    >
                        <FiArrowLeft />
                        Back to Customers
                    </button>

                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <FiUser className="text-xl" />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold text-slate-800">
                                {profile.name}
                            </h1>

                            <p className="mt-1 text-sm text-slate-500">
                                Customer #{profile.id}
                            </p>
                        </div>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() =>
                        navigate(
                            `/admin/customers/${profile.id}/edit`
                        )
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500"
                >
                    <FiEdit3 />
                    Edit Customer
                </button>
            </div>

            {/* Metrics */}
            <CustomerMetrics metrics={metrics} />

            {/* Profile */}
            <CustomerProfile profile={profile} />

            {/* History */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <CustomerBookingHistory
                    bookings={history?.bookings || []}
                />

                <CustomerPaymentHistory
                    payments={history?.payments || []}
                />
            </div>

            {/* Inquiries */}
            <CustomerInquiryHistory
                inquiries={history?.custom_trip_inquiries || []}
            />
        </div>
    );
}