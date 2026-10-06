import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OfferForm from "../components/OfferForm";
import { offerService } from "../services/offerService";
import { usePageTitle } from "../../../context/PageTitleContext";

export default function OfferEdit() {
    usePageTitle("Edit Offer", "Update the promotional offer");
    const { id } = useParams();
    const navigate = useNavigate();

    const [offer, setOffer] = useState(null);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [errors, setErrors] = useState({});
    const [loadError, setLoadError] = useState("");

    async function fetchOffer() {
        try {
            setLoading(true);
            setLoadError("");

            const response =
                await offerService.getOffer(id);

            setOffer(response.data);
        } catch (err) {
            console.error(
                "Fetch offer error:",
                err
            );

            setLoadError(
                err.response?.data?.message ||
                "Failed to load offer."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchOffer();
    }, [id]);

    async function handleSubmit(data) {
        try {
            setSubmitting(true);
            setErrors({});

            await offerService.updateOffer(id, data);

            navigate("/admin/offers");
        } catch (err) {
            console.error(
                "Update offer error:",
                err
            );

            const responseErrors =
                err.response?.data?.errors || {};

            setErrors({
                ...responseErrors,
                general:
                    err.response?.data?.message ||
                    "Failed to update offer.",
            });
        } finally {
            setSubmitting(false);
        }
    }

    if (loading) {
        return (
             <div className="flex min-h-[400px] items-center justify-center">
                <div className="flex items-center gap-3 text-sm text-slate-500">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
                    Loading offer...
                </div>
            </div>
        );
    }

    if (loadError) {
        return (
            <div className="rounded-md bg-red-50 p-4 text-sm text-red-700">
                {loadError}
            </div>
        );
    }

    if (!offer) {
        return (
            <div className="rounded-lg border bg-white p-8 text-center text-sm text-gray-500">
                Offer not found.
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">
                    Edit Offer
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Update the promotional offer.
                </p>
            </div>

            <OfferForm
                initialData={offer}
                onSubmit={handleSubmit}
                submitting={submitting}
                errors={errors}
            />
        </div>
    );
}