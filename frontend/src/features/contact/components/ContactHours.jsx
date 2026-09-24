export default function ContactHours({ customFields = {} }) {
  const hours = customFields.office_hours || 'Sun–Fri: 9:00 AM – 6:00 PM (Saturday: Closed)';

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <p className="mb-1 text-sm font-semibold text-deep-navy">Office hours</p>
      <p className="whitespace-pre-line text-xs leading-relaxed text-text-secondary">{hours}</p>
    </div>
  );
}