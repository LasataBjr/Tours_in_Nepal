
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";
import BlogForm from "../components/BlogForm";
import { usePageTitle } from "../../../context/PageTitleContext";

export default function BlogEdit() {
    usePageTitle('Edit Blog', 'Modify the details of this blog post');
    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const [initialData, setInitialData] = useState(null);

    useEffect(() => {
        const fetchBlog = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(
                    ENDPOINTS.ADMIN.BLOG_POSTS.SHOW(id)
                );

                const post = response.data.data;

                setInitialData({
                    ...post,
                    category_ids: post.categories
                        ? post.categories.map((category) => category.id)
                        : [],
                    featured_media_id: post.featured_media_id || "",
                    featured_media_url:
                        post.featured_media?.url ||
                        post.featured_media_url ||
                        "",
                    meta_title: post.meta_title || "",
                    meta_description: post.meta_description || "",
                });
            } catch (err) {
                console.error("Failed to load blog:", err);
                setError(
                    err.response?.data?.message ||
                    "Failed to load blog post details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchBlog();
    }, [id]);

    const handleUpdate = async (formData) => {
        try {
            setSubmitting(true);
            setError("");

            await api.put(
                ENDPOINTS.ADMIN.BLOG_POSTS.UPDATE(id),
                formData
            );

            alert("Blog post updated successfully!");
            navigate("/admin/blog-posts");
        } catch (err) {
            console.error("Failed to update blog:", err);

            setError(
                err.response?.data?.message ||
                "Failed to update blog post. Please check your inputs."
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-blue border-t-transparent" />
                <span className="ml-3 text-sm font-medium text-text-secondary">
                    Loading blog details...
                </span>
            </div>
        );
    }

    if (error && !initialData) {
        return (
            <div className="mx-auto max-w-5xl space-y-4 p-6">
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                    {error}
                </div>
                <button
                    type="button"
                    onClick={() => navigate("/admin/blogs")}
                    className="rounded-xl border border-border px-4 py-2 text-sm font-semibold"
                >
                    Back to Blogs
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-4 p-6">
            {error && (
                <div className="mx-auto max-w-5xl rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                    {error}
                </div>
            )}

            {initialData && (
                <BlogForm
                    key={id}
                    initialData={initialData}
                    onSubmit={handleUpdate}
                    loading={submitting}
                    isEdit={true}
                />
            )}
        </div>
    );
}