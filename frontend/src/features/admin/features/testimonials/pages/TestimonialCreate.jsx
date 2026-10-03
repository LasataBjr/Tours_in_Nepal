import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePageTitle } from "../../../context/PageTitleContext";
import { testimonialService } from "../services/testimonialService";
import TestimonialForm from "../components/TestimonialForm";

export default function TestimonialCreate() {
    usePageTitle("Add Testimonial", "Create a new customer review");

    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const handleCreate = async (formData) => {
        setLoading(true);
        try {
            await testimonialService.create(formData);
            navigate("/admin/testimonials");
        } catch (err) {
            console.error("Failed to create testimonial", err);
            alert(err.response?.data?.message || "Failed to create testimonial.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto">
            <TestimonialForm onSubmit={handleCreate} loading={loading} />
        </div>
    );
}