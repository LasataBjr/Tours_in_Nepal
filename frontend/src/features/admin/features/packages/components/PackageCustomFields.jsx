import { useEffect, useState } from "react";
import { getPackageCustomFields } from "../services/packageCustomFieldService";
import CustomFieldBuilderModal from "./CustomFieldBuilderModal";
import CustomFieldRenderer from "./CustomFieldRenderer";

export default function PackageCustomFields({
    values = {},
    setValues,
    errors = {},
}) {
    const [fields, setFields] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showBuilder, setShowBuilder] = useState(false);

    async function loadFields() {
        setLoading(true);
        setError("");

        try {
            const response = await getPackageCustomFields();
            const allFields = response.data || response || [];

            const packageFields = allFields
                .filter(
                    (field) =>
                        field.entity_type === "package" &&
                        field.is_active === true
                )
                .sort(
                    (a, b) => (a.sort_order || 0) - (b.sort_order || 0)
                );

            setFields(packageFields);

            // Ensure any newly loaded fields have an entry in the parent values state
            setValues((prev) => {
                const updated = { ...prev };
                packageFields.forEach((field) => {
                    if (updated[field.key] === undefined) {
                        updated[field.key] = field.default_value || "";
                    }
                });
                return updated;
            });
        } catch (err) {
            console.error("Load package custom fields error:", err);
            setError(
                err.response?.data?.message ||
                    "Failed to load package custom fields."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadFields();
    }, []);

    function handleValueChange(key, value) {
        setValues((previous) => ({
            ...previous,
            [key]: value,
        }));
    }

    function handleFieldCreated() {
        loadFields(); // Reloads definitions and seeds default state values for new fields
    }

    return (
        <>
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-sm font-bold tracking-wider text-slate-900 uppercase">
                            Package Details & Attributes
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Additional custom fields configured for tour packages.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowBuilder(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 transition"
                    >
                        <span className="text-emerald-600 font-black">+</span> Add Custom Field
                    </button>
                </div>

                {loading && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-xs font-medium text-slate-500 animate-pulse">
                        Loading custom fields...
                    </div>
                )}

                {error && !loading && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700 shadow-xs">
                        {error}
                    </div>
                )}

                {!loading && !error && fields.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 p-8 text-center">
                        <p className="text-xs font-medium text-slate-500">
                            No package custom fields have been created yet.
                        </p>
                        <button
                            type="button"
                            onClick={() => setShowBuilder(true)}
                            className="mt-2 inline-flex items-center text-xs font-bold text-emerald-600 hover:text-emerald-500 transition"
                        >
                            Create your first custom field →
                        </button>
                    </div>
                )}

                {!loading && !error && fields.length > 0 && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                        {fields.map((field) => (
                            <div key={field.id} className="pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                                <CustomFieldRenderer
                                    field={field}
                                    value={values[field.key]}
                                    onChange={handleValueChange}
                                    error={errors[field.key]}
                                />
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <CustomFieldBuilderModal
                isOpen={showBuilder}
                onClose={() => setShowBuilder(false)}
                onCreated={handleFieldCreated}
            />
        </>
    );
}