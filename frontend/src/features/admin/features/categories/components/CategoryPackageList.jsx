import { FiPackage } from "react-icons/fi";

export default function CategoryPackageList({ packages = [] }) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-4">
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                        <FiPackage size={18} />
                    </div>

                    <div>
                        <h2 className="font-semibold text-slate-900">
                            Packages
                        </h2>

                        <p className="text-sm text-slate-500">
                            Packages assigned to this category.
                        </p>
                    </div>
                </div>
            </div>

            {packages.length === 0 ? (
                <div className="px-6 py-10 text-center text-sm text-slate-500">
                    No packages are currently assigned to this category.
                </div>
            ) : (
                <div className="divide-y divide-slate-200">
                    {packages.map((pkg) => (
                        <div
                            key={pkg.id}
                            className="flex items-center justify-between gap-4 px-6 py-4"
                        >
                            <div>
                                <p className="font-medium text-slate-900">
                                    {pkg.title}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                    /{pkg.slug}
                                </p>
                            </div>

                            <span
                                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                    pkg.status
                                        ? "bg-emerald-50 text-emerald-700"
                                        : "bg-slate-100 text-slate-600"
                                }`}
                            >
                                {pkg.status ? "Active" : "Inactive"}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}