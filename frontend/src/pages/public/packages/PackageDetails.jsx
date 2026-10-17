import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { usePackage } from "../../../features/packages/hooks/usePackage";
import Loading from "../../../components/feedback/Loading";
import ErrorMessage from "../../../components/feedback/ErrorMessage";
import Container from "../../../components/common/Container";
import PackageGallerySlider from "../../../features/packages/components/PackageGallerySlider";

const KNOWN_GOOD_TO_KNOW_KEYS = ["max_altitude", "best_season", "permits", "visa_information"];

function Counter({ label, sublabel, value, onChange, min = 0 }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border px-3 py-2">
      <div>
        <p className="text-sm font-medium text-deep-navy">{label}</p>
        {sublabel && <p className="text-[10px] text-text-secondary">{sublabel}</p>}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          className="flex h-6 w-6 items-center justify-center rounded-full border border-border text-sm text-text-secondary transition hover:border-brand-blue hover:text-brand-blue"
          aria-label={`Decrease ${label}`}
        >
          −
        </button>
        <span className="w-4 text-center text-sm font-semibold text-deep-navy">{value}</span>
        <button
          type="button"
          onClick={() => onChange(value + 1)}
          className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-btn text-sm text-white transition hover:bg-btn-hover"
          aria-label={`Increase ${label}`}
        >
          +
        </button>
      </div>
    </div>
  );
}

export default function PackageDetails() {
  const { slug } = useParams();
  const { package: pkg, loading, error, refetch } = usePackage(slug);
  const [activeTab, setActiveTab] = useState("overview");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [departureId, setDepartureId] = useState(null);

  if (loading) {
    return (
      <div className="min-h-screen bg-page-bg py-24">
        <Loading message="Loading package adventure..." size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-page-bg py-24">
        <Container>
          <ErrorMessage message={error} onRetry={refetch} />
        </Container>
      </div>
    );
  }

  if (!pkg) return null;

  const gallery = pkg.media?.gallery || [];
  const customFields = pkg.custom_fields || {};
  const currency = pkg.currency || "USD";
  const departures = pkg.departures || [];
  const activeDepartureId = departureId ?? departures[0]?.id ?? null;

  const parseCostItems = (items) => {
    if (!items) return [];
    if (Array.isArray(items)) return items;
    try {
      return JSON.parse(items);
    } catch {
      return [];
    }
  };
  const costIncludes = parseCostItems(customFields.cost_includes);
  const costExcludes = parseCostItems(customFields.cost_excludes);

  const extraFieldEntries = Object.entries(customFields).filter(
    ([key]) =>
      !KNOWN_GOOD_TO_KNOW_KEYS.includes(key) &&
      key !== "cost_includes" &&
      key !== "cost_excludes" &&
      key !== "packing_notes"
  );


  function tierPriceFor(travellerType, count) {
    if (count <= 0) return 0;
    const tiers = (pkg.pricings || []).filter((p) => p.traveller_type === travellerType);
    const match = tiers.find(
      (t) => count >= t.min_travellers && (t.max_travellers == null || count <= t.max_travellers)
    );
    // Fall back to the highest-count tier if the selection exceeds all defined
    // ranges (e.g. more travelers than the largest bracket covers)
    return match?.price_per_person ?? tiers[tiers.length - 1]?.price_per_person ?? 0;
  }

  const adultPricePerPerson = tierPriceFor("adult", adults);
  const childPricePerPerson = tierPriceFor("child", children);
  const subtotal = adults * adultPricePerPerson + children * childPricePerPerson;

  // Active offer — confirm discount_type / discount_value against your Offer
  // model. Applied to the real subtotal, not starting_price, so the estimate
  // reflects what the group-size pricing actually produced.
  const activeOffer = pkg.offers?.[0];
  let discountAmount = 0;
  if (activeOffer && subtotal > 0) {
    if (activeOffer.discount_type === "percentage") {
      discountAmount = subtotal * (activeOffer.discount_value / 100);
    } else if (activeOffer.discount_type === "fixed") {
      discountAmount = activeOffer.discount_value;
    }
  }
  const estimatedTotal = Math.max(0, subtotal - discountAmount);

  const formatPrice = (val) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(val);

  // Carries the sidebar's selections forward — BookingPage reads these to
  // pre-generate the right number of adult/child traveler forms and
  // pre-select the departure, rather than starting from a blank slate.
  const bookingParams = new URLSearchParams({
    adults: String(adults),
    children: String(children),
    ...(activeDepartureId ? { departure_id: String(activeDepartureId) } : {}),
  }).toString();

  return (
    <main className="min-h-screen bg-page-bg pb-20 pt-8">
      <Container>
        <div className="mb-6">
          <Link
            to="/packages"
            className="inline-flex items-center gap-2 text-xs font-medium text-text-secondary transition-colors hover:text-brand-blue"
          >
            ← Back to all packages
          </Link>
        </div>

        {/* Header */}
        <div className="mb-6">
          {pkg.category?.name && (
            <span className="mb-3 inline-block rounded-md bg-light-accent px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary-btn">
              {pkg.category.name}
            </span>
          )}
          <h1 className="mb-3 text-3xl font-bold tracking-tight text-deep-navy md:text-4xl">
            {pkg.title}
          </h1>

          {/* Enhanced Metadata Bar with Icons & Badges */}
          <div className="flex flex-wrap items-center gap-2.5 text-sm">
            {/* Duration */}
            <div className="flex items-center gap-1.5 rounded-lg bg-light-accent px-3 py-1.5 text-deep-navy font-medium shadow-2xs">
              <svg className="h-4 w-4 text-brand-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{pkg.duration_days} Days / {pkg.duration_nights} Nights</span>
            </div>

            {/* Difficulty */}
            <div className="flex items-center gap-1.5 rounded-lg bg-light-accent px-3 py-1.5 text-deep-navy font-medium shadow-2xs capitalize">
              <svg className="h-4 w-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>{pkg.difficulty || "Moderate"}</span>
            </div>

            {/* Group Type */}
            <div className="flex items-center gap-1.5 rounded-lg bg-light-accent px-3 py-1.5 text-deep-navy font-medium shadow-2xs">
              <svg className="h-4 w-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span>{pkg.group_type || "Group & Private"}</span>
            </div>
          </div>

          {pkg.destinations?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {pkg.destinations.map((d) => (
                <Link
                  key={d.id}
                  to={`/destinations/${d.slug}`}
                  className="rounded-full border border-border px-3 py-1 text-xs text-text-secondary transition hover:border-brand-blue hover:text-brand-blue"
                >
                  {d.name}
                </Link>
              ))}
            </div>
          )}
        </div>
        
        {/* Persistent hero gallery slider — stays visible regardless of active tab */}
        <div className="mb-6">
          <PackageGallerySlider
            cover={pkg.media?.cover}
            gallery={gallery}
            title={pkg.title}
          />
        </div>

        {/* Main layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left column — tabs (text/data content only, no images) */}
          <div className="space-y-6 lg:col-span-2">
            <div className="flex overflow-x-auto border-b border-border">
              {[
                { id: "overview", label: "Overview" },
                { id: "itinerary", label: "Itinerary" },
                { id: "costs", label: "Cost Details" },
                { id: "good-to-know", label: "Good to Know" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap border-b-2 px-6 py-3 text-sm font-semibold transition-colors ${
                    activeTab === tab.id
                      ? "border-brand-blue text-brand-blue"
                      : "border-transparent text-text-secondary hover:text-deep-navy"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === "overview" && (
              <div className="animate-fadeIn rounded-2xl border border-border bg-surface p-6 shadow-xs md:p-8">
                <h2 className="mb-4 text-xl font-bold text-deep-navy">Adventure Overview</h2>
                <div 
                    className="whitespace-pre-line leading-relaxed text-text-secondary"
                    dangerouslySetInnerHTML={{ __html: pkg.description || pkg.short_description }}
                />
              </div>
            )}

            {activeTab === "itinerary" && (
              <div className="animate-fadeIn rounded-2xl border border-border bg-surface p-6 shadow-xs md:p-8">
                <h2 className="mb-6 text-xl font-bold text-deep-navy">Day-by-Day Itinerary</h2>
                {pkg.itineraries?.length > 0 ? (
                  <div className="space-y-6 border-l-2 border-light-accent pl-4 md:pl-6">
                    {pkg.itineraries.map((day) => (
                      <div key={day.id} className="relative">
                        <span className="absolute -left-[21.5px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-blue ring-4 ring-page-bg md:-left-[31.5px]" />
                        <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-brand-blue">
                          Day {day.day_number}
                        </div>
                        <h3 className="mb-2 text-base font-semibold text-deep-navy">{day.title}</h3>
                        <p className="text-sm leading-relaxed text-text-secondary">{day.description}</p>
                        
                        {/* Accommodation info */}
                        {day.accommodation && (
                          <div className="mt-2 text-xs text-text-secondary">
                            <strong>Stay:</strong> {day.accommodation}
                          </div>
                        )}

                        {/* Meals Included Badges */}
                        {(day.breakfast_included || day.lunch_included || day.dinner_included) && (
                          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                            <strong className="text-deep-navy">Meals Included:</strong>
                            <div className="flex gap-1.5">
                              {day.breakfast_included && (
                                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                                  Breakfast
                                </span>
                              )}
                              {day.lunch_included && (
                                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                                  Lunch
                                </span>
                              )}
                              {day.dinner_included && (
                                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                                  Dinner
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-text-secondary">Itinerary details coming soon.</p>
                )}
              </div>
            )}

            {activeTab === "costs" && (
              <div className="animate-fadeIn space-y-6">
                {pkg.pricings?.length > 0 && (
                  <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs md:p-8">
                    <h3 className="mb-4 text-xl font-bold text-deep-navy">Group-Size Pricing Matrix</h3>
                    <p className="mb-4 text-xs text-text-secondary">
                      The per-person cost scales lower when you travel with a larger group size.
                    </p>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left">
                        <thead>
                          <tr className="border-b border-border text-xs uppercase tracking-wider text-text-secondary">
                            <th className="px-4 py-3">Traveller Type</th>
                            <th className="px-4 py-3">Group Size</th>
                            <th className="px-4 py-3 text-right">Price Per Person</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border text-sm">
                          {pkg.pricings.map((price) => (
                            <tr key={price.id} className="transition-colors hover:bg-light-accent/50">
                              <td className="px-4 py-3 font-medium capitalize text-deep-navy">{price.traveller_type}</td>
                              <td className="px-4 py-3 text-text-secondary">
                                {price.min_travellers}{price.max_travellers ? ` - ${price.max_travellers}` : "+"} Travellers
                              </td>
                              <td className="px-4 py-3 text-right font-bold text-brand-blue">
                                {formatPrice(price.price_per_person)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {costIncludes.length > 0 && (
                    <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
                      <h4 className="mb-4 text-base font-bold text-emerald-700">Cost Includes</h4>
                      <ul className="space-y-2.5 text-sm text-text-secondary">
                        {costIncludes.map((item, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="font-bold text-emerald-600">✓</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {costExcludes.length > 0 && (
                    <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
                      <h4 className="mb-4 text-base font-bold text-rose-700">Cost Excludes</h4>
                      <ul className="space-y-2.5 text-sm text-text-secondary">
                        {costExcludes.map((item, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="font-bold text-rose-600">✕</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "good-to-know" && (
              <div className="animate-fadeIn space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-xs md:p-8">
                <h2 className="text-xl font-bold text-deep-navy">Good to Know</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {customFields.max_altitude && (
                    <div className="rounded-xl bg-light-accent p-4">
                      <span className="block text-xs font-semibold uppercase tracking-wider text-text-secondary">Max Altitude</span>
                      <span className="text-sm font-bold text-deep-navy">{customFields.max_altitude}</span>
                    </div>
                  )}
                  {customFields.best_season && (
                    <div className="rounded-xl bg-light-accent p-4">
                      <span className="block text-xs font-semibold uppercase tracking-wider text-text-secondary">Best Season</span>
                      <span className="text-sm font-bold text-deep-navy">{customFields.best_season}</span>
                    </div>
                  )}
                  {customFields.permits && (
                    <div className="rounded-xl bg-light-accent p-4">
                      <span className="block text-xs font-semibold uppercase tracking-wider text-text-secondary">Permits Required</span>
                      <span className="text-sm font-bold text-deep-navy">{customFields.permits}</span>
                    </div>
                  )}
                  {customFields.visa_information && (
                    <div className="rounded-xl bg-light-accent p-4">
                      <span className="block text-xs font-semibold uppercase tracking-wider text-text-secondary">Visa Info</span>
                      <span className="text-sm font-bold text-deep-navy">{customFields.visa_information}</span>
                    </div>
                  )}
                  {extraFieldEntries.map(([key, value]) => (
                    <div key={key} className="rounded-xl bg-light-accent p-4">
                      <span className="block text-xs font-semibold uppercase tracking-wider text-text-secondary">
                        {key.replace(/_/g, " ")}
                      </span>
                      <span className="text-sm font-bold text-deep-navy">{String(value)}</span>
                    </div>
                  ))}
                </div>
                {customFields.packing_notes && (
                  <div className="rounded-xl bg-light-accent p-4">
                    <span className="block text-xs font-semibold uppercase tracking-wider text-text-secondary">Packing Notes</span>
                    <p className="mt-1 text-sm leading-relaxed text-deep-navy">{customFields.packing_notes}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right column — booking configurator (selection + estimate only;
              full traveler/contact details are collected on BookingPage) */}
          <div className="space-y-6">
            <div className="sticky top-6 rounded-2xl border border-border bg-surface p-6 shadow-md">
              {/* Price */}
              <div className="mb-4 border-b border-border pb-4">
                <span className="text-xs text-text-secondary">From</span>
                <div className="text-3xl font-bold text-deep-navy">
                  {formatPrice(pkg.starting_price)}
                </div>
                <p className="mt-1 text-xs text-text-secondary">per person</p>
                {activeOffer && (
                  <span className="mt-2 inline-block rounded-md bg-light-accent px-2.5 py-1 text-xs font-medium text-primary-btn">
                    {activeOffer.name} · code {activeOffer.code}
                  </span>
                )}
              </div>

              {/* Traveler counts */}
              <div className="mb-4 space-y-2">
                <p className="text-sm font-semibold text-deep-navy">Travelers</p>
                <Counter label="Adults" sublabel="Age 12+" value={adults} onChange={setAdults} min={1} />
                <Counter label="Children" sublabel="Age 2–11" value={children} onChange={setChildren} min={0} />
              </div>

              {/* Departure */}
              <div className="mb-5">
                <label className="mb-1 block text-sm font-semibold text-deep-navy">Departure</label>
                {departures.length > 0 ? (
                  <>
                    <select
                      value={activeDepartureId ?? ""}
                      onChange={(e) => setDepartureId(e.target.value)}
                      className="w-full rounded-lg border border-border bg-page-bg px-3 py-2 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
                    >
                      {departures.map((d) => (
                        <option key={d.id} value={d.id}>
                          {new Date(d.start_date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </option>
                      ))}
                    </select>
                    <p className="mt-1 text-xs text-text-secondary">
                      {pkg.duration_days} days
                      {/* Capacity/spots-left intentionally omitted — add only once
                          the departures API actually returns remaining capacity */}
                    </p>
                  </>
                ) : (
                  <div className="rounded-lg border border-border bg-page-bg px-3 py-2 text-xs text-text-secondary">
                    No fixed dates — request a custom date below
                  </div>
                )}
              </div>

              {/* Estimated total — real tier pricing, for UX only. Laravel
                  recalculates and returns the authoritative total when the
                  booking is actually created; this is never sent as a price. */}
              <div className="mb-5 rounded-xl bg-light-accent p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                  Estimated total
                </p>
                <div className="space-y-1 text-xs text-text-secondary">
                  {adults > 0 && (
                    <div className="flex justify-between">
                      <span>{adults} adult{adults > 1 ? "s" : ""}</span>
                      <span>{formatPrice(adults * adultPricePerPerson)}</span>
                    </div>
                  )}
                  {children > 0 && (
                    <div className="flex justify-between">
                      <span>{children} child{children > 1 ? "ren" : ""}</span>
                      <span>{formatPrice(children * childPricePerPerson)}</span>
                    </div>
                  )}
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-primary-btn">
                      <span>Discount</span>
                      <span>−{formatPrice(discountAmount)}</span>
                    </div>
                  )}
                </div>
                <div className="mt-2 flex justify-between border-t border-border pt-2 text-base font-bold text-deep-navy">
                  <span>Total</span>
                  <span>{formatPrice(estimatedTotal)}</span>
                </div>
                <p className="mt-1 text-[10px] text-text-secondary">
                  Estimate only — confirmed at checkout
                </p>
              </div>

              {/* Two distinct CTAs */}
              <div className="space-y-2">
                <Link
                  to={`/booking/${pkg.slug}?${bookingParams}`}
                  className="block w-full rounded-xl bg-primary-btn py-3 text-center text-sm font-semibold text-white shadow-xs transition hover:bg-btn-hover"
                >
                  Continue to Booking
                </Link>
                <Link
                  to={`/custom-trip-inquiries?package_id=${pkg.id}`}
                  className="block w-full rounded-xl border border-border py-3 text-center text-sm font-semibold text-deep-navy transition hover:border-brand-blue hover:text-brand-blue"
                >
                  Request a custom trip
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </main>
  );
}