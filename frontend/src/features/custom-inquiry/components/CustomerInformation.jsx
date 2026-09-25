export default function CustomerInformation({ customer, onChange }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-brand-blue">
        Customer Information
      </h3>

      <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-text-secondary">First name *</label>
          <input
            type="text"
            name="first_name"
            required
            value={customer.first_name}
            onChange={onChange}
            className="w-full rounded-lg border border-border bg-page-bg px-3 py-2 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
            placeholder="John"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-text-secondary">Last name *</label>
          <input
            type="text"
            name="last_name"
            required
            value={customer.last_name}
            onChange={onChange}
            className="w-full rounded-lg border border-border bg-page-bg px-3 py-2 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
            placeholder="Smith"
          />
        </div>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-text-secondary">Email *</label>
          <input
            type="email"
            name="email"
            required
            value={customer.email}
            onChange={onChange}
            className="w-full rounded-lg border border-border bg-page-bg px-3 py-2 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
            placeholder="john@example.com"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-text-secondary">Phone</label>
          <input
            type="text"
            name="phone"
            value={customer.phone}
            onChange={onChange}
            className="w-full rounded-lg border border-border bg-page-bg px-3 py-2 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
            placeholder="+1 555 123456"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-text-secondary">Country</label>
        <input
          type="text"
          name="country"
          value={customer.country}
          onChange={onChange}
          className="w-full rounded-lg border border-border bg-page-bg px-3 py-2 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
          placeholder="United States"
        />
      </div>
    </div>
  );
}