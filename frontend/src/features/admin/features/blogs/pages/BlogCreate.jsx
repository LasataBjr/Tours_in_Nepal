import { useState } from "react";
import { useNavigate } from "react-router-dom";
import BlogForm from "../components/BlogForm";
import { createBlogPost } from "../services/blogService"; // Adjust path to match where you created blogService.js

export default function BlogCreate() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (formData) => {
        try {
            setLoading(true);
            setError("");

            // Sends the payload (including title, content, featured_media_id, category_ids, etc.) to Laravel
            await createBlogPost(formData);

            // Redirect back to the admin blogs list on success
            navigate("/admin/blogs");
        } catch (err) {
            console.error("Failed to create blog post:", err);
            setError(
                err.response?.data?.message || 
                "Failed to save blog post. Please check your inputs and try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <h1 className="text-2xl font-bold text-slate-900">Create New Blog</h1>

            {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700">
                    {error}
                </div>
            )}

            <BlogForm
                onSubmit={handleSubmit}
                loading={loading}
                isEdit={false}
            />
        </div>
    );
}