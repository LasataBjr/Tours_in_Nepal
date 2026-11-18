export default function TravellerForm({
  traveller,
  index,
  onChange,
}) {
  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    onChange(index, {
      ...traveller,
      [name]:
        type === "checkbox"
          ? checked
          : name === "age"
            ? value === ""
              ? ""
              : Number(value)
            : value,
    });
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-border bg-page-bg px-3 py-2.5 text-sm text-deep-navy outline-none focus:border-brand-blue";

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-xs md:p-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-bold text-deep-navy">
          Traveller {index + 1}
        </h3>

        <span className="rounded-full bg-light-accent px-3 py-1 text-xs font-semibold capitalize text-primary-btn">
          {traveller.traveller_type}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-deep-navy">
          First Name *
          <input
            name="first_name"
            value={traveller.first_name}
            onChange={handleChange}
            maxLength={50}
            required
            className={inputClass}
          />
        </label>

        <label className="text-sm font-medium text-deep-navy">
          Last Name *
          <input
            name="last_name"
            value={traveller.last_name}
            onChange={handleChange}
            maxLength={50}
            required
            className={inputClass}
          />
        </label>

        <label className="text-sm font-medium text-deep-navy">
          Age *
          <input
            type="number"
            name="age"
            value={traveller.age}
            onChange={handleChange}
            min={0}
            max={120}
            required
            className={inputClass}
          />
        </label>

        <label className="text-sm font-medium text-deep-navy">
          Gender *
          <select
            name="gender"
            value={traveller.gender}
            onChange={handleChange}
            required
            className={inputClass}
          >
            <option value="prefer_not_to_say">Prefer not to say</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </label>

        <label className="text-sm font-medium text-deep-navy">
          Nationality *
          <input
            name="nationality"
            value={traveller.nationality}
            onChange={handleChange}
            maxLength={100}
            required
            className={inputClass}
          />
        </label>

        <label className="text-sm font-medium text-deep-navy">
          Passport Number
          <input
            name="passport_number"
            value={traveller.passport_number}
            onChange={handleChange}
            maxLength={100}
            className={inputClass}
          />
        </label>

        <label className="flex items-center gap-3 rounded-lg bg-page-bg p-3 text-sm text-deep-navy sm:col-span-2">
          <input
            type="checkbox"
            name="visa_required"
            checked={traveller.visa_required}
            onChange={handleChange}
            className="h-4 w-4 accent-current"
          />
          This traveller requires visa assistance
        </label>
      </div>
    </section>
  );
}