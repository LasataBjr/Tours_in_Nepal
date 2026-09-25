export default function TripDetails({ inquiry, onChange, onFlexibleToggle }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-brand-blue">
        Trip Details
      </h3>

      <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-text-secondary">
            Travel date <span className="font-normal text-text-secondary/70">(optional)</span>
          </label>
          <input
            type="date"
            name="travel_date"
            value={inquiry.travel_date}
            onChange={onChange}
            className="w-full rounded-lg border border-border bg-page-bg px-3 py-2 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-text-secondary">Flexible date?</label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onFlexibleToggle(true)}
              className={`flex-1 rounded-lg border py-2 text-sm font-medium transition ${
                inquiry.flexible_date
                  ? 'border-primary-btn bg-primary-btn text-white'
                  : 'border-border bg-page-bg text-text-secondary hover:border-brand-blue/40'
              }`}
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => onFlexibleToggle(false)}
              className={`flex-1 rounded-lg border py-2 text-sm font-medium transition ${
                !inquiry.flexible_date
                  ? 'border-primary-btn bg-primary-btn text-white'
                  : 'border-border bg-page-bg text-text-secondary hover:border-brand-blue/40'
              }`}
            >
              No
            </button>
          </div>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-text-secondary">Number of travellers *</label>
        <input
          type="number"
          min="1"
          name="traveller_count"
          required
          value={inquiry.traveller_count}
          onChange={onChange}
          className="w-full rounded-lg border border-border bg-page-bg px-3 py-2 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
          placeholder="e.g. 2"
        />
      </div>
    </div>
  );
}