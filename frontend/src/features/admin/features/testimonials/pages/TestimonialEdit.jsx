import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { usePageTitle } from "../../../context/PageTitleContext";
import { testimonialService } from "../services/testimonialService";
import TestimonialForm from "../components/TestimonialForm";

export default function TestimonialEdit() {
    usePageTitle("Edit Testimonial", "Modify existing customer review details");

    const { id } = useParams();
    const navigate = useNavigate();
    const [testimonial, setTestimonial] = useState(null);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    useEffect(() => {
        testimonialService.getById(id)
            .then((res) => {
                // Handle case where resource is wrapped in data or returned directly
                setTestimonial(res.data || res);
                setFetching(false);
            })
            .catch((err) => {
                console.error("Failed to fetch testimonial", err);
                alert("Failed to load testimonial details.");
                navigate("/admin/testimonials");
            });
    }, [id, navigate]);

    const handleUpdate = async (formData) => {
        setLoading(true);
        try {
            await testimonialService.update(id, formData);
            navigate("/admin/testimonials");
        } catch (err) {
            console.error("Failed to update testimonial", err);
            alert(err.response?.data?.message || "Failed to update testimonial.");
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
                Loading testimonial data...
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto">
            <TestimonialForm
                initialData={testimonial}
                onSubmit={handleUpdate}
                loading={loading}
            />
        </div>
    );
}