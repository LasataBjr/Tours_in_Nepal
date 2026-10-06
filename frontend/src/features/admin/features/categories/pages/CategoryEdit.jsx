import { useEffect, useState } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { useNavigate, useParams } from "react-router-dom";
import CategoryForm from "../components/CategoryForm";
import categoryService from "../services/categoryService";
import { usePageTitle } from "../../../context/PageTitleContext";

export default function CategoryEdit() {
    usePageTitle("Edit Category", "Update the category information");
    const navigate = useNavigate();
    const { id } = useParams();

    const [category, setCategory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchCategory = async () => {
            try {
                setLoading(true);

                const response =
                    await categoryService.getCategory(id);

                setCategory(response.data);
            } catch (err) {
                console.error("Category fetch error:", err);

                setError(
                    err?.response?.data?.message ||
                        "Unable to load category."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchCategory();
    }, [id]);

    const handleSubmit = async (data) => {
        try {
            setSaving(true);

            await categoryService.updateCategory(id, data);

            navigate(`/admin/categories/${id}`);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
             <div className="flex min-h-[400px] items-center justify-center">
                <div className="flex items-center gap-3 text-sm text-slate-500">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
                    Loading category...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
            </div>
        );
    }

    if (!category) return null;

    return (
        <div className="space-y-6">
            <div>
                <button
                    type="button"
                    onClick={() =>
                        navigate(`/admin/categories/${id}`)
                    }
                    className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
                >
                    <FiArrowLeft size={16} />
                    Back to Category
                </button>

                <h1 className="text-2xl font-bold text-slate-900">
                    Edit Category
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    Update the category information.
                </p>
            </div>

            <CategoryForm
                initialData={category}
                onSubmit={handleSubmit}
                loading={saving}
                submitLabel="Update Category"
            />
        </div>
    );
}