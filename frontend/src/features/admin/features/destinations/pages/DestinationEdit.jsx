import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import DestinationForm from "../components/DestinationForm";
import {
    getAdminDestination,
    updateAdminDestination,
} from "../services/destinationServices";
import { usePageTitle } from "../../../context/PageTitleContext";

export default function DestinationEdit() {
    usePageTitle('Edit Destination', 'Modify the details of this destination');
    const { id } = useParams();
    const navigate = useNavigate();

    const [destination, setDestination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchDestination() {
            try {
                setLoading(true);
                setError("");

                const response = await getAdminDestination(id);
                const record = response.data ?? response;

                setDestination(record);
            } catch (err) {
                console.error("Failed to load destination:", err);
                setError(
                    err.response?.data?.message ||
                    "Could not load this destination."
                );
            } finally {
                setLoading(false);
            }
        }

        if (id) fetchDestination();
    }, [id]);

    const handleUpdate = async (formData) => {
        try {
            setSaving(true);
            setError("");

            await updateAdminDestination(id, formData);

            navigate("/admin/destinations");
        } catch (err) {
            console.error("Failed to update destination:", err);

            const validationErrors = err.response?.data?.errors;
            const firstValidationMessage = validationErrors
                ? Object.values(validationErrors).flat()[0]
                : null;

            setError(
                firstValidationMessage ||
                err.response?.data?.message ||
                "Could not update destination. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-blue border-t-transparent" />
                <span className="ml-3 text-sm font-medium text-text-secondary">Loading destination...</span>
            </div>
        );
    }

    if (error && !destination) {
        return (
            <div className="space-y-4 p-6">
                <p className="text-sm text-rose-600">{error}</p>
                <button
                    type="button"
                    onClick={() => navigate("/admin/destinations")}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
                >
                    Back to Destinations
                </button>
            </div>
        );
    }

    if (!destination) return null;

    return (
        <div className="space-y-4">
            {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                    {error}
                </div>
            )}

            <DestinationForm
                initialData={destination}
                onSubmit={handleUpdate}
                loading={saving}
                isEdit={true}
            />
        </div>
    );
}