import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import DestinationForm from "../components/DestinationForm";
import { getAdminDestination, updateAdminDestination, } from "../services/destinationServices";
import { getDestinationCustomFieldDefinitions, createDestinationCustomField, syncDestinationCustomFieldValues } from "../services/destinationCustomFieldService";
import { usePageTitle } from "../../../context/PageTitleContext";

export default function DestinationEdit() {
    usePageTitle('Edit Destination', 'Modify the details of this destination');
    const { id } = useParams();
    const navigate = useNavigate();

    const [customFieldDefinitions, setCustomFieldDefinitions] = useState([]);
    const [destination, setDestination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchDestination() {
            try {
                setLoading(true);
                setError("");

                const [destinationResult, fieldsResult] =
                    await Promise.allSettled([
                        getAdminDestination(id),
                        getDestinationCustomFieldDefinitions(),
                    ]);

                // Load destination data.
                if (destinationResult.status === "rejected") {
                    throw destinationResult.reason;
                }

                const response = destinationResult.value;
                const record = response.data ?? response;

                setDestination(record);

                // Load custom-field definitions separately.
                if (fieldsResult.status === "fulfilled") {
                    const result = fieldsResult.value;

                    const definitions =
                        Array.isArray(result?.data)
                            ? result.data
                            : Array.isArray(result)
                                ? result
                                : [];

                    setCustomFieldDefinitions(definitions);
                } else {
                    console.error(
                        "Failed to load custom-field definitions:",
                        fieldsResult.reason
                    );

                    setCustomFieldDefinitions([]);
                    setError(
                        "Destination loaded, but custom-field definitions could not be loaded. Please check the custom-fields API."
                    );
                }
            } catch (err) {
                console.error("Failed to load destination:", err);

                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Could not load this destination."
                );
            } finally {
                setLoading(false);
            }
        }

        if (id) fetchDestination();
    }, [id]);

    const handleUpdate = async (formData) => {
        let destinationUpdated = false;

        try {
            setSaving(true);
            setError("");

            // Separate custom fields from destination data.
            const {
                custom_fields = [],
                ...destinationData
            } = formData;

            // Update the destination.
            await updateAdminDestination(id, destinationData);

            destinationUpdated = true;

            // Create newly added custom-field definitions.
            for (const field of custom_fields) {
                if (!field.isNew) continue;

                await createDestinationCustomField({
                    name: field.name,
                    key: field.key,
                    entity_type: "destination",
                    field_type: field.field_type,
                    options:
                        field.field_type === "select"
                            ? field.options ?? []
                            : [],
                    is_required: false,
                    is_active: true,
                    sort_order: 0,
                });
            }

            // Collect values for the destination.
            const fields = {};

            for (const field of custom_fields) {
                if (!field.key) continue;

                fields[field.key] = field.value ?? "";
            }

            // Synchronize the values with Laravel.
            if (Object.keys(fields).length > 0) {
                await syncDestinationCustomFieldValues(id, fields);
            }

            // Return to the destination list.
            navigate("/admin/destinations");
        } catch (err) {
            console.error("Failed to update destination:", err);

            const validationErrors = err.response?.data?.errors;

            const firstValidationMessage = validationErrors
                ? Object.values(validationErrors).flat()[0]
                : null;

            setError(
                firstValidationMessage ||
                (destinationUpdated
                    ? err.response?.data?.message ||
                    err.message ||
                    "The destination was updated, but its custom fields could not be saved."
                    : err.response?.data?.message ||
                    err.message ||
                    "Could not update this destination. Please try again.")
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
                customFieldDefinitions={customFieldDefinitions}
                onSubmit={handleUpdate}
                loading={saving}
                isEdit={true}
            />
        </div>
    );
}