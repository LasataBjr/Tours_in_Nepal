import { useEffect, useState } from "react";
import {
    FiArrowLeft,
    FiSave,
    FiUser,
    FiMail,
    FiPhone,
    FiMapPin,
    FiHome,
    FiFileText,
} from "react-icons/fi";
import { useNavigate, useParams } from "react-router-dom";
import customerService from "../services/customerService";
import {usePageTitle} from "../../../context/PageTitleContext";

export default function CustomerEdit() {
    usePageTitle('Edit Customer', 'Update customer contact and internal information');
    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [form, setForm] = useState({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        country: "",
        address: "",
        notes: "",
    });

    useEffect(() => {
        const loadCustomer = async () => {
            try {
                setLoading(true);

                const response =
                    await customerService.getCustomer(id);

                const profile = response.data?.profile;

                if (!profile) {
                    throw new Error("Customer profile not found.");
                }

                const nameParts = (profile.name || "").trim().split(/\s+/);

                setForm({
                    first_name: nameParts[0] || "",
                    last_name: nameParts.slice(1).join(" ") || "",
                    email: profile.email || "",
                    phone: profile.phone || "",
                    country: profile.country || "",
                    address: profile.address || "",
                    notes: profile.notes || "",
                });
            } catch (error) {
                console.error("Customer load error:", error);

                setError(
                    error?.response?.data?.message ||
                        error.message ||
                        "Failed to load customer."
                );
            } finally {
                setLoading(false);
            }
        };

        loadCustomer();
    }, [id]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await customerService.updateCustomer(id, form);

            setSuccess("Customer information updated successfully.");

            setTimeout(() => {
                navigate(`/admin/customers/${id}`);
            }, 700);
        } catch (error) {
            console.error("Customer update error:", error);

            const validationErrors =
                error?.response?.data?.errors;

            if (validationErrors) {
                const firstError = Object.values(
                    validationErrors
                )[0]?.[0];

                setError(
                    firstError ||
                        "Please check the form and try again."
                );
            } else {
                setError(
                    error?.response?.data?.message ||
                        "Failed to update customer."
                );
            }
        } finally {
            setSaving(false);
        }
    };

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

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            {/* Header */}
            <div>
                <button
                    type="button"
                    onClick={() =>
                        navigate(`/admin/customers/${id}`)
                    }
                    className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800"
                >
                    <FiArrowLeft />
                    Back to Customer
                </button>

                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <FiUser className="text-xl" />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">
                            Edit Customer
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Update customer contact and internal information.
                        </p>
                    </div>
                </div>
            </div>

            {/* Alerts */}
            {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    {error}
                </div>
            )}

            {success && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                    {success}
                </div>
            )}

            {/* Form */}
            <form
                onSubmit={handleSubmit}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
                <div className="border-b border-slate-100 px-6 py-5">
                    <h2 className="font-semibold text-slate-800">
                        Customer Information
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Keep customer contact information accurate.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
                    <FormField
                        label="First Name"
                        name="first_name"
                        value={form.first_name}
                        onChange={handleChange}
                        icon={FiUser}
                        required
                    />

                    <FormField
                        label="Last Name"
                        name="last_name"
                        value={form.last_name}
                        onChange={handleChange}
                        icon={FiUser}
                        required
                    />

                    <FormField
                        label="Email"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        icon={FiMail}
                        required
                    />

                    <FormField
                        label="Phone"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        icon={FiPhone}
                    />

                    <FormField
                        label="Country"
                        name="country"
                        value={form.country}
                        onChange={handleChange}
                        icon={FiMapPin}
                    />

                    <div className="md:col-span-2">
                        <FormField
                            label="Address"
                            name="address"
                            value={form.address}
                            onChange={handleChange}
                            icon={FiHome}
                        />
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Internal Notes
                        </label>

                        <div className="relative">
                            <FiFileText className="absolute left-3 top-3.5 text-slate-400" />

                            <textarea
                                name="notes"
                                value={form.notes}
                                onChange={handleChange}
                                rows={5}
                                placeholder="Add internal notes about this customer..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <p className="mt-1.5 text-xs text-slate-400">
                            These notes are for internal admin use.
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={() =>
                            navigate(`/admin/customers/${id}`)
                        }
                        className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {saving ? (
                            <>
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                Saving...
                            </>
                        ) : (
                            <>
                                <FiSave />
                                Save Changes
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

function FormField({
    label,
    name,
    type = "text",
    value,
    onChange,
    icon: Icon,
    required = false,
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
                {label}
                {required && (
                    <span className="ml-1 text-rose-500">*</span>
                )}
            </label>

            <div className="relative">
                {Icon && (
                    <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                )}

                <input
                    type={type}
                    name={name}
                    value={value}
                    onChange={onChange}
                    required={required}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
            </div>
        </div>
    );
}