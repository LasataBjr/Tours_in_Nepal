import { useEffect, useState } from "react";
import {
    FiArrowLeft,
    FiEdit2,
    FiFolder,
} from "react-icons/fi";
import { useNavigate, useParams } from "react-router-dom";
import CategoryPackageList from "../components/CategoryPackageList";
import categoryService from "../services/categoryService";
import { usePageTitle } from "../../../context/PageTitleContext";

export default function CategoryShow() {
    usePageTitle("Category Details", "View the details of a tour package category");
    const navigate = useNavigate();
    const { id } = useParams();

    const [category, setCategory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchCategory = async () => {
            try {
                setLoading(true);
                setError("");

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
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                    <button
                        type="button"
                        onClick={() => navigate("/admin/categories")}
                        className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
                    >
                        <FiArrowLeft size={16} />
                        Back to Categories
                    </button>

                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                            <FiFolder size={24} />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold text-slate-900">
                                {category.name}
                            </h1>

                            <p className="text-sm text-slate-500">
                                /{category.slug}
                            </p>
                        </div>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() =>
                        navigate(
                            `/admin/categories/${category.id}/edit`
                        )
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-500"
                >
                    <FiEdit2 size={16} />
                    Edit Category
                </button>
            </div>

            {/* Information */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-6 py-4">
                    <h2 className="font-semibold text-slate-900">
                        Category Information
                    </h2>
                </div>

                <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                            Name
                        </p>

                        <p className="mt-1 text-sm font-medium text-slate-900">
                            {category.name}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                            Slug
                        </p>

                        <p className="mt-1 text-sm text-slate-700">
                            /{category.slug}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                            Status
                        </p>

                        <span
                            className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                                category.status
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-slate-100 text-slate-600"
                            }`}
                        >
                            {category.status ? "Active" : "Inactive"}
                        </span>
                    </div>

                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                            Created
                        </p>

                        <p className="mt-1 text-sm text-slate-700">
                            {formatDate(category.created_at)}
                        </p>
                    </div>

                    <div className="md:col-span-2">
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                            Description
                        </p>

                        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                            {category.description ||
                                "No description provided."}
                        </p>
                    </div>
                </div>
            </div>

            {/* Packages */}
            <CategoryPackageList
                packages={category.packages || []}
            />
        </div>
    );
}

function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}