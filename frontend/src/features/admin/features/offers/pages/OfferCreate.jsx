import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi"
import OfferForm from "../components/OfferForm";
import { offerService } from "../services/offerService";
import {usePageTitle} from "../../../context/PageTitleContext"; 

export default function OfferCreate() {
    usePageTitle("Create Offer ", "Set up a new promotional discount coupon for your travel packages");
    const navigate = useNavigate();
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    async function handleSubmit(data) {
        try {
            setSubmitting(true);
            setErrors({});

            await offerService.createOffer(data);

            navigate("/admin/offers");
        } catch (err) {
            console.error("Create offer error:", err);

            const responseErrors = err.response?.data?.errors || {};

            setErrors({
                ...responseErrors,
                general:
                    err.response?.data?.message ||
                    "Failed to create offer.",
            });
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6 pb-12">
            {/* Header Section with Back Button */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition shadow-sm"
                        title="Go back"
                    >
                        <FiArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                            Create Offer
                        </h1>
                        <p className="text-sm text-gray-500">
                            Set up a new promotional discount coupon for your travel packages.
                        </p>
                    </div>
                </div>
            </div>

            {/* Offer Form Component */}
            <OfferForm
                onSubmit={handleSubmit}
                submitting={submitting}
                errors={errors}
            />
        </div>
    );
}