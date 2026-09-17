import { Link } from 'react-router-dom';

export default function DestinationCard({ destination }) {
  const fallbackImage = 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&q=80&w=800';
  const imageUrl = destination.cover_image?.url || fallbackImage;
  
  // Safely grab the package count passed from the updated controller
  const tourCount = destination.packages_count ?? 0;

  return (
    <Link
      to={`/destinations/${destination.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-brand-blue/40"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-light-accent">
        <img
          src={imageUrl}
          alt={destination.cover_image?.alt_text || destination.name}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = fallbackImage;
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        
        <div className="absolute bottom-4 left-4 right-4">
          <h3 className="text-xl font-bold text-white group-hover:text-brand-blue transition-colors">
            {destination.name}
          </h3>
          {/* Swapped short description for the tour count format */}
          <p className="text-xs text-white/90 font-medium mt-1">
            {tourCount} {tourCount === 1 ? 'tour available' : 'tours available'}
          </p>
        </div>
      </div>
    </Link>
  );
}