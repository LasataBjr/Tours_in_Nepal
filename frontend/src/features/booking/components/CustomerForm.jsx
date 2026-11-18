export default function CustomerForm({ customer, onChange }) {
  function handleChange(event) {
    const { name, value } = event.target;

    onChange({
      ...customer,
      [name]: value,
    });
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-border bg-page-bg px-3 py-2.5 text-sm text-deep-navy outline-none focus:border-brand-blue";

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-xs md:p-6">
      <h2 className="text-lg font-bold text-deep-navy">
        Contact Information
      </h2>

      <p className="mt-1 text-sm text-text-secondary">
        We will use these details to contact you about your booking.
      </p>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-deep-navy">
          First Name *
          <input
            type="text"
            name="first_name"
            value={customer.first_name}
            onChange={handleChange}
            maxLength={50}
            autoComplete="given-name"
            required
            className={inputClass}
          />
        </label>

        <label className="text-sm font-medium text-deep-navy">
          Last Name *
          <input
            type="text"
            name="last_name"
            value={customer.last_name}
            onChange={handleChange}
            maxLength={50}
            autoComplete="family-name"
            required
            className={inputClass}
          />
        </label>

        <label className="text-sm font-medium text-deep-navy">
          Email Address *
          <input
            type="email"
            name="email"
            value={customer.email}
            onChange={handleChange}
            maxLength={100}
            autoComplete="email"
            required
            className={inputClass}
          />
        </label>

        <label className="text-sm font-medium text-deep-navy">
          Phone Number *
          <input
            type="tel"
            name="phone"
            value={customer.phone}
            onChange={handleChange}
            maxLength={30}
            autoComplete="tel"
            required
            className={inputClass}
          />
        </label>

        <label className="text-sm font-medium text-deep-navy sm:col-span-2">
          Country *
          <input
            type="text"
            name="country"
            value={customer.country}
            onChange={handleChange}
            maxLength={100}
            autoComplete="country-name"
            required
            className={inputClass}
          />
        </label>
      </div>
    </section>
  );
}