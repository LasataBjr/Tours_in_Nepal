export default function InquiryStatusBadge({ status }) {
  const styles = {
    new: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    processing: 'bg-amber-50 text-amber-700 border-amber-200',
    contacted: 'bg-blue-50 text-blue-700 border-blue-200',
    closed: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  const currentStyle = styles[status] || styles.closed;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${currentStyle}`}
    >
      {status || 'Unknown'}
    </span>
  );
}