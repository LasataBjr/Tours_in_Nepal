export default function BudgetDetails({ inquiry, onChange }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-brand-blue">Budget</h3>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-medium text-text-secondary">Budget (per person)</label>
          <input
            type="number"
            name="budget"
            value={inquiry.budget}
            onChange={onChange}
            className="w-full rounded-lg border border-border bg-page-bg px-3 py-2 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
            placeholder="e.g. 1200"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-text-secondary">Currency *</label>
          <select
            name="budget_currency"
            value={inquiry.budget_currency}
            onChange={onChange}
            className="w-full rounded-lg border border-border bg-page-bg px-3 py-2 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
          >
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="AUD">AUD</option>
          </select>
        </div>
      </div>
    </div>
  );
}