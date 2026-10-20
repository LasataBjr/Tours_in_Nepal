const STATUS_STYLES = {
    new: "bg-blue-100 text-blue-700",
    read: "bg-slate-100 text-slate-700",
    replied: "bg-emerald-100 text-emerald-700",
    closed: "bg-gray-200 text-gray-700",
};

export default function ContactInquiryStatusBadge({ status }) {
    const normalizedStatus = status || "new";

    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                STATUS_STYLES[normalizedStatus] || STATUS_STYLES.new
            }`}
        >
            {normalizedStatus}
        </span>
    );
}