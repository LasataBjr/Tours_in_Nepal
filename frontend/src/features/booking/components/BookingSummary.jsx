export default function BookingSummary({
  pkg,
  adults,
  children,
  departure,
  customStartDate,
}) {
  const currency = pkg.currency || "USD";

  const formatPrice = (value) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(Number(value) || 0);

  return (
    <aside className="rounded-2xl border border-border bg-surface p-5 shadow-xs md:p-6">
      <h2 className="text-lg font-bold text-deep-navy">
        Booking Summary
      </h2>

      <div className="mt-4 border-b border-border pb-4">
        <p className="text-xs font-medium uppercase tracking-wide text-text-secondary">
          Package
        </p>

        <h3 className="mt-1 font-semibold text-deep-navy">
          {pkg.title}
        </h3>

        <p className="mt-2 text-sm text-text-secondary">
          {pkg.duration_days} days / {pkg.duration_nights} nights
        </p>
      </div>

      <div className="space-y-3 border-b border-border py-4 text-sm">
        <div className="flex justify-between gap-4">
          <span className="text-text-secondary">Adults</span>
          <span className="font-semibold text-deep-navy">{adults}</span>
        </div>

        <div className="flex justify-between gap-4">
          <span className="text-text-secondary">Children</span>
          <span className="font-semibold text-deep-navy">{children}</span>
        </div>

        <div className="flex justify-between gap-4">
          <span className="text-text-secondary">Total travellers</span>
          <span className="font-semibold text-deep-navy">
            {adults + children}
          </span>
        </div>

        <div className="flex justify-between gap-4">
          <span className="text-text-secondary">Departure</span>
          <span className="text-right font-semibold text-deep-navy">
            {departure
              ? new Date(`${departure.start_date}T00:00:00`).toLocaleDateString(
                  "en-US",
                  { month: "short", day: "numeric", year: "numeric" },
                )
              : customStartDate || "Choose a custom date"}
          </span>
        </div>
      </div>

      <div className="pt-4">
        <p className="text-xs text-text-secondary">Starting price per person</p>

        <p className="mt-1 text-2xl font-bold text-deep-navy">
          {formatPrice(pkg.starting_price)}
        </p>

        <p className="mt-3 text-xs leading-relaxed text-text-secondary">
          This is the package starting price, not your final group total.
          Laravel will calculate the applicable group pricing and discount
          when you submit your booking.
        </p>
      </div>
    </aside>
  );
}