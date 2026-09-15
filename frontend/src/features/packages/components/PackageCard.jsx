import { Link } from 'react-router-dom';

export default function PackageCard({ pkg }) {
  // Fallback placeholder image if media cover isn't set
  const coverImage = pkg.media?.cover?.url || 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&q=80&w=800';

  return (
    <div className="bg-surface rounded-xl border border-border overflow-hidden shadow-xs hover:shadow-md transition flex flex-col group">
      {/* Image Container */}
      <div className="relative aspect-[16/10] overflow-hidden bg-light-accent">
        {coverImage ? (
            <img src={coverImage}
                alt={pkg.media?.cover?.alt_text || pkg.title}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
            />
        ) : (
            <div className="flex h-full items-center justify-center">
                <span className="text-sm text-text-secondary">
                    No image available
                </span>
            </div>
        )}
        {pkg.category?.name && (
          <span className="absolute top-3 left-3 bg-surface/90 backdrop-blur-xs text-deep-navy text-xs font-medium px-2.5 py-1 rounded-md">
            {pkg.category.name}
          </span>
        )}
      </div>

      {/* Content Area */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center gap-2 text-xs text-text-secondary mb-2">
          <span>{pkg.duration_days} Days / {pkg.duration_nights} Nights</span>
          <span>•</span>
          <span className="capitalize">{pkg.difficulty}</span>
        </div>

        <h3 className="text-base font-medium text-deep-navy mb-2 line-clamp-2 group-hover:text-brand-blue transition">
          <Link to={`/packages/${pkg.slug}`}>
            {pkg.title}
          </Link>
        </h3>

        <p className="text-text-secondary text-sm line-clamp-2 mb-4">
          {pkg.short_description}
        </p>

        {/* Footer info: Price & Action */}
        <div className="mt-auto pt-4 border-t border-border flex items-center justify-between">
          <div>
            <span className="text-xs text-text-secondary block">Starting from</span>
            <span className="text-lg font-semibold text-deep-navy">
                {/* Fallback to USD, or use pkg.currency / pkg.currency_code if provided by Laravel */}
                {/* Format the price using Intl.NumberFormat for proper currency formatting */}
                {new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: pkg.currency || 'USD',
                    maximumFractionDigits: 0,
                }).format(pkg.starting_price)}
            </span>
          </div>

          <Link
            to={`/packages/${pkg.slug}`}
            className="bg-light-accent hover:bg-brand-blue hover:text-white text-primary-btn text-xs font-medium px-3.5 py-2 rounded-lg transition"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}