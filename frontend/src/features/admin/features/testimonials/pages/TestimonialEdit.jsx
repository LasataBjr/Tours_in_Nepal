import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { usePageTitle } from "../../../context/PageTitleContext";
import { testimonialService } from "../services/testimonialService";
import TestimonialForm from "../components/TestimonialForm";

export default function TestimonialEdit() {
    usePageTitle(
        "Edit Testimonial",
        "Modify existing customer review details"
    );

    const { id } = useParams();
    const navigate = useNavigate();

    const [testimonial, setTestimonial] = useState(null);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    useEffect(() => {
        const fetchTestimonial = async () => {
            try {
                setFetching(true);

                const response = await testimonialService.getById(id);

                // Extract the actual testimonial object from Laravel's response wrapper
                const testimonialData = response?.data?.data || response?.data;

                if (!testimonialData) {
                    throw new Error("Testimonial data was not returned.");
                }

                setTestimonial(testimonialData);
            } catch (err) {
                console.error("Failed to fetch testimonial:", err);
                alert("Failed to load testimonial details.");
                navigate("/admin/testimonials");
            } finally {
                setFetching(false);
            }
        };

        fetchTestimonial();
    }, [id, navigate]);

    const handleUpdate = async (formData) => {
        setLoading(true);

        try {
            await testimonialService.update(id, formData);
            navigate("/admin/testimonials");
        } catch (err) {
            console.error("Failed to update testimonial:", err);
            alert(
                err.response?.data?.message ||
                    "Failed to update testimonial."
            );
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

    if (!testimonial) {
        return (
            <div className="flex h-64 items-center justify-center text-sm text-red-500">
                Testimonial data could not be loaded.
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-5xl">
            <TestimonialForm
                initialData={testimonial}
                onSubmit={handleUpdate}
                loading={loading}
            />
        </div>
    );
}