export default function DestinationQuickFacts({ customFields = {} }) {
  const fields = Object.entries(customFields);

  if (fields.length === 0) return null;

  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-deep-navy">Good to know</h3>
      <div className="flex flex-wrap gap-2">
        {fields.map(([key, value]) => (
          <div key={key} className="rounded-lg bg-light-accent px-3 py-2">
            <p className="text-[10px] uppercase tracking-wide text-text-secondary">
              {key.replace(/_/g, ' ')}
            </p>
            <p className="text-sm font-semibold text-deep-navy">{String(value)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}