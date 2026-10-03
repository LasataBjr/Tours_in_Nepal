
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createAdminDestination } from "../services/destinationServices";
import DestinationForm from "../components/DestinationForm";
import { usePageTitle } from "../../../context/PageTitleContext";

export default function DestinationCreate() {
    usePageTitle('Create Destination', 'Add a new destination to the platform');
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (formData) => {
        try {
            setLoading(true);
            setError("");

            await createAdminDestination(formData);

            navigate("/admin/destinations");
        } catch (err) {
            console.error("Create destination error:", err);

            const responseErrors = err.response?.data?.errors;
            if (responseErrors) {
                setError(
                    Object.values(responseErrors)
                        .flat()
                        .join(" ")
                );
            } else {
                setError(
                    err.response?.data?.message ||
                    "Failed to create destination."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 p-6">
            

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