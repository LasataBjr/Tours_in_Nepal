import { useState } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

import CategoryForm from "../components/CategoryForm";
import categoryService from "../services/categoryService";
import { usePageTitle } from "../../../context/PageTitleContext";

export default function CategoryCreate() {
    usePageTitle("Create Category", "Add a new tour package category");
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);

    const handleSubmit = async (data) => {
        try {
            setLoading(true);

            const response = await categoryService.createCategory(data);

            navigate(`/admin/categories/${response.data.id}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <button
                    type="button"
                    onClick={() => navigate("/admin/categories")}
                    className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
                >
                    <FiArrowLeft size={16} />
                    Back to Categories
                </button>

                <h1 className="text-2xl font-bold text-slate-900">
                    Create Category
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    Create a new tour package category.
                </p>
            </div>

            <CategoryForm
                onSubmit={handleSubmit}
                loading={loading}
                submitLabel="Create Category"
            />
        </div>
    );
}