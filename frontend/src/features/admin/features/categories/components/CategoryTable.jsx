import {
    FiEdit2,
    FiEye,
    FiPower,
    FiPackage,
} from "react-icons/fi";

export default function CategoryTable({
    categories = [],
    onView,
    onEdit,
    onDeactivate,
    actionLoading,
}) {
    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Category
                            </th>

                            <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Slug
                            </th>

                            <th className="px-6 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Status
                            </th>

                            <th className="px-6 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Created
                            </th>

                            <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Actions
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-200">
                        {categories.length === 0 ? (
                            <tr>
                                <td
                                    colSpan="5"
                                    className="px-6 py-12 text-center text-sm text-slate-500"
                                >
                                    No categories found.
                                </td>
                            </tr>
                        ) : (
                            categories.map((category) => (
                                <tr
                                    key={category.id}
                                    className="transition hover:bg-slate-50"
                                >
                                    <td className="px-6 py-4">
                                        <div>
                                            <p className="font-medium text-slate-900">
                                                {category.name}
                                            </p>

                                            {category.description && (
                                                <p className="mt-1 max-w-md truncate text-xs text-slate-500">
                                                    {category.description}
                                                </p>
                                            )}
                                        </div>
                                    </td>

                                    <td className="px-6 py-4">
                                        <span className="text-sm text-slate-600">
                                            /{category.slug}
                                        </span>
                                    </td>

                                    <td className="px-6 py-4 text-center">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                                                category.status
                                                    ? "bg-emerald-50 text-emerald-700"
                                                    : "bg-slate-100 text-slate-600"
                                            }`}
                                        >
                                            {category.status
                                                ? "Active"
                                                : "Inactive"}
                                        </span>
                                    </td>

                                    <td className="px-6 py-4 text-center text-sm text-slate-500">
                                        {formatDate(category.created_at)}
                                    </td>

                                    <td className="px-6 py-4">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onView(category.id)
                                                }
                                                className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                                                title="View"
                                            >
                                                <FiEye size={17} />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onEdit(category.id)
                                                }
                                                className="rounded-lg p-2 text-slate-500 transition hover:bg-amber-50 hover:text-amber-600"
                                                title="Edit"
                                            >
                                                <FiEdit2 size={17} />
                                            </button>

                                            {category.status && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onDeactivate(
                                                            category.id
                                                        )
                                                    }
                                                    disabled={
                                                        actionLoading ===
                                                        category.id
                                                    }
                                                    className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                                    title="Deactivate"
                                                >
                                                    <FiPower size={17} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}