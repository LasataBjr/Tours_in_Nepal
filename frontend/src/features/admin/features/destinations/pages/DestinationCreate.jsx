import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createAdminDestination } from "../services/destinationServices";
import { createDestinationCustomField, syncDestinationCustomFieldValues } from "../services/destinationCustomFieldService";
import DestinationForm from "../components/DestinationForm";
import { usePageTitle } from "../../../context/PageTitleContext";

export default function DestinationCreate() {
    usePageTitle('Create Destination', 'Add a new destination to the platform');
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (formData) => {
        let destinationCreated = false;

        try {
            setLoading(true);
            setError("");

            // 1. Separate custom fields from normal destination data.
            const {
                custom_fields = [],
                ...destinationData
            } = formData;

            // 2. Create the destination first.
            const response = await createAdminDestination(destinationData);

            const destinationId =
                response?.data?.id ??
                response?.id ??
                response?.destination?.id;

            if (!destinationId) {
                throw new Error(
                    "Destination was created, but its ID could not be retrieved."
                );
            }

            destinationCreated = true;

            // 3. Create definitions for newly added custom fields.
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

            // 4. Prepare the field values for Laravel.
            const fields = {};

            for (const field of custom_fields) {
                if (!field.key) continue;

                fields[field.key] = field.value ?? "";
            }

            // 5. Save values against the newly created destination.
            if (Object.keys(fields).length > 0) {
                await syncDestinationCustomFieldValues(
                    destinationId,
                    fields
                );
            }

            // 6. Return to the destination list.
            navigate("/admin/destinations");
        } catch (err) {
            console.error("Create destination error:", err);

            const responseErrors = err.response?.data?.errors;

            if (responseErrors) {
                setError(
                    Object.values(responseErrors).flat().join(" ")
                );
            } else if (destinationCreated) {
                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "The destination was created, but its custom fields could not be saved. Please edit the destination and try again."
                );
            } else {
                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Failed to create destination."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            <DestinationForm
                onSubmit={handleSubmit}
                loading={loading}
            />
        </div>
    );
}