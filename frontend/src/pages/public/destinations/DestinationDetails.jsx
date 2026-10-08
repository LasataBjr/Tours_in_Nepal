import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Container from '../../../components/common/Container';
import Loading from '../../../components/feedback/Loading';
import ErrorMessage from '../../../components/feedback/ErrorMessage';
import PackageGrid from '../../../features/packages/components/PackageGrid';
import { useDestination } from '../../../features/destinations/hooks/useDestinations';
import DestinationQuickFacts from '../../../features/destinations/components/DestinationQuickFacts';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&q=80&w=1200';
const AMBIENT_ROTATE_MS = 6000;

export default function DestinationDetails() {
  const { slug } = useParams();
  const { destination, loading, error } = useDestination(slug);
  const [activeIndex, setActiveIndex] = useState(0);

  // Field path note: SHOW endpoint returns `media.cover` / `media.gallery`,
  // not `cover_image` — that field only exists on the INDEX/list response.
  const heroImages = destination
    ? [
        ...(destination.media?.cover ? [destination.media.cover] : []),
        ...(destination.media?.gallery || []),
      ]
    : [];

  useEffect(() => {
    if (heroImages.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % heroImages.length);
    }, AMBIENT_ROTATE_MS);
    return () => clearInterval(timer);
  }, [heroImages.length]);

  if (loading) {
    return (
      <div className="py-32 text-center">
        <Loading message="Loading destination details..." size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <Container className="py-20">
        <ErrorMessage message={error} />
      </Container>
    );
  }

  if (!destination) return null;

  const packages = destination.packages || [];
  const customFields = destination.custom_fields || {};
  const images = heroImages.length > 0 ? heroImages : [{ url: FALLBACK_IMAGE }];

  return (
    <main className="min-h-screen bg-page-bg pb-16 pt-8">
      <Container>
        {/* Back Link */}
        <div className="mb-6">
          <Link
            to="/destinations"
            className="inline-flex items-center text-sm font-medium text-text-secondary transition-colors hover:text-brand-blue"
          >
            ← Back to all destinations
          </Link>
        </div>

        {/* Label + heading sit above the hero, not overlaid on it */}
        <div className="mb-4 flex items-start justify-between">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-brand-blue">
              {destination.country || 'Nepal'}
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-deep-navy md:text-4xl">
              {destination.name}
            </h1>
          </div>
          {/* Placeholder for future actions (share/save) */}
          <button
            type="button"
            aria-label="More options"
            className="rounded-full p-2 text-text-secondary transition hover:bg-light-accent hover:text-deep-navy"
          >
            ⋯
          </button>
        </div>

        {/* Hero — ambient auto-rotating backdrop with dot indicators only */}
        <div className="relative mb-10 aspect-[16/7] overflow-hidden rounded-2xl bg-deep-navy">
          {images.map((img, i) => (
            <img
              key={img.id ?? i}
              src={img.url}
              alt={img.alt_text || destination.name}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out ${
                i === activeIndex ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
          {images.length > 1 && (
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5">
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  aria-label={`Go to image ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === activeIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/60'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* About + Good to know, side by side, no bordered card wrapper */}
        <div className="mb-14 grid grid-cols-1 gap-10 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            <h2 className="text-lg font-semibold text-deep-navy">
              About this region
            </h2>

            {destination.description ? (
              <div
                className="prose prose-slate max-w-none leading-relaxed text-text-secondary"
                dangerouslySetInnerHTML={{
                  __html: destination.description,
                }}
              />
            ) : (
              <p className="leading-relaxed text-text-secondary">
                {destination.short_description || "No description available."}
              </p>
            )}
          </div>

          <DestinationQuickFacts customFields={customFields} />
        </div>

        {/* Linked packages */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-deep-navy">Tours in this region</h2>
        </div>

        {packages.length > 0 ? (
          <PackageGrid packages={packages} />
        ) : (
          <div className="rounded-2xl border border-border bg-surface py-16 text-center">
            <p className="text-sm text-text-secondary">
              No tour packages currently available for this destination.
            </p>
          </div>
        )}
      </Container>
    </main>
  );
}