import { Link } from 'react-router-dom';

export default function PackageCard({ pkg }) {
  // Guard clause: if pkg is missing, prevent crash
  if (!pkg) return null;

  // Safe image resolution supporting multiple backend structures
  const coverImage = 
    pkg.media?.cover?.url || 
    pkg.cover_url || 
    pkg.image || 
    pkg.cover || 
    'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&q=80&w=800';

  const activeOffer = pkg.offers?.[0];

  return (
    <Link
      to={`/packages/${pkg.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-brand-blue/40"
    >
      {/* Image Container */}
      <div className="relative aspect-[16/10] overflow-hidden bg-light-accent">
        <img
          src={coverImage}
          alt={pkg.media?.cover?.alt_text || pkg.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        
        {/* Subtle gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-60" />

        {/* Category Badge */}
        {pkg.category?.name && (
          <span className="absolute top-3 left-3 z-10 rounded-lg bg-white/90 backdrop-blur-md px-3 py-1 text-xs font-semibold text-deep-navy shadow-xs">
            {pkg.category.name}
          </span>
        )}

        {/* Offer / Discount Badge */}
        {activeOffer && (
          <span className="absolute top-3 right-3 z-10 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-bold text-white shadow-md animate-pulse">
            {activeOffer.discount_type === 'percentage' 
              ? `${activeOffer.discount_value}% OFF` 
              : 'Special Offer'}
          </span>
        )}
      </div>

      {/* Content Area */}
      <div className="flex flex-1 flex-col p-5">
        {/* Meta info with icons */}
        <div className="mb-2.5 flex items-center gap-3 text-xs font-medium text-text-secondary">
          <span className="flex items-center gap-1 text-brand-blue font-semibold">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {pkg.duration_days ?? 0}D / {pkg.duration_nights ?? 0}N
          </span>
          <span>•</span>
          <span className="capitalize text-amber-600 font-semibold">{pkg.difficulty || "Moderate"}</span>
        </div>

        <h3 className="mb-2 text-lg font-bold tracking-tight text-deep-navy transition-colors group-hover:text-brand-blue line-clamp-2">
          {pkg.title}
        </h3>

        <p className="mb-4 text-sm text-text-secondary line-clamp-2 leading-relaxed">
          {pkg.short_description}
        </p>

        {/* Footer info: Price & Action CTA */}
        <div className="mt-auto flex items-center justify-between border-t border-border pt-4">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-text-secondary">Starting from</span>
            <span className="text-xl font-extrabold text-deep-navy">
              {new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: pkg.currency || 'USD',
                maximumFractionDigits: 0,
              }).format(pkg.starting_price || 0)}
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-xl bg-light-accent px-4 py-2 text-xs font-bold text-primary-btn transition-all group-hover:bg-brand-blue group-hover:text-white shadow-2xs">
            Explore
            <svg className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}