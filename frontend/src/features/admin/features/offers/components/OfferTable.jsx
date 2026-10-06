import { 
    FiTag, 
    FiEdit2, 
    FiSlash, 
    FiCheckCircle, 
    FiXCircle 
} from "react-icons/fi";

export default function OfferTable({
    offers = [],
    onEdit,
    onDeactivate,
}) {
    function formatDiscount(offer) {
        if (offer.discount_type === "percentage") {
            return `${offer.discount_value}%`;
        }

        return `${offer.discount_value} OFF`;
    }

    function formatDate(date) {
        if (!date) return "No expiry";

        return new Date(date).toLocaleDateString();
    }

    function isCurrentlyActive(offer) {
        if (!offer.status) return false;

        const now = new Date();

        if (
            offer.start_date &&
            new Date(offer.start_date) > now
        ) {
            return false;
        }

        if (
            offer.end_date &&
            new Date(offer.end_date) < now
        ) {
            return false;
        }

        return true;
    }

    if (offers.length === 0) {
        return (
            <div className="rounded-xl border border-gray-100 bg-white p-12 text-center shadow-sm">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-50 text-blue-600 mb-3">
                    <FiTag className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-semibold text-gray-900">No offers found</h3>
                <p className="text-xs text-gray-500 mt-1">Get started by creating a new promotional discount coupon.</p>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-md shadow-gray-100">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-100">
                    <thead className="bg-gray-50/75">
                        <tr>
                            <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                Offer
                            </th>

                            <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                Code
                            </th>

                            <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                Discount
                            </th>

                            <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                Validity
                            </th>

                            <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                Status
                            </th>

                            <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                                Actions
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100 bg-white">
                        {offers.map((offer) => {
                            const active = isCurrentlyActive(offer);

                            return (
                                <tr
                                    key={offer.id}
                                    className="hover:bg-blue-50/30 transition-colors"
                                >
                                    {/* Name */}
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="font-semibold text-gray-900 text-sm">
                                            {offer.name}
                                        </div>
                                    </td>

                                    {/* Code */}
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="inline-flex items-center gap-1.5 rounded-md bg-gray-100/80 px-2.5 py-1 font-mono text-xs font-semibold text-gray-800 border border-gray-200/50">
                                            <FiTag className="w-3 h-3 text-gray-400" />
                                            {offer.code}
                                        </span>
                                    </td>

                                    {/* Discount */}
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                                        {formatDiscount(offer)}
                                    </td>

                                    {/* Validity */}
                                    <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-600">
                                        <div className="font-medium">
                                            {formatDate(offer.start_date)}
                                        </div>
                                        <div className="text-gray-400 mt-0.5">
                                            to {formatDate(offer.end_date)}
                                        </div>
                                    </td>

                                    {/* Status */}
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {active ? (
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200/60">
                                                <FiCheckCircle className="w-3.5 h-3.5" />
                                                Active
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600 border border-gray-200/60">
                                                <FiXCircle className="w-3.5 h-3.5" />
                                                Inactive
                                            </span>
                                        )}
                                    </td>

                                    {/* Actions */}
                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() => onEdit(offer.id)}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition shadow-sm"
                                            >
                                                <FiEdit2 className="w-3.5 h-3.5" />
                                                Edit
                                            </button>

                                            {offer.status && (
                                                <button
                                                    type="button"
                                                    onClick={() => onDeactivate(offer.id)}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 transition shadow-sm"
                                                >
                                                    <FiSlash className="w-3.5 h-3.5" />
                                                    Deactivate
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}