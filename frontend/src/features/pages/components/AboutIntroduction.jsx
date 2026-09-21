import { useState, useEffect } from 'react';
import Container from '../../../components/common/Container';

const ROTATE_MS = 4500;

/**
 * media.introduction is a real 5-image collection (see AboutMediaSeeder),
 * so this renders an actual auto-rotating slider — not a static image.
 * Same ambient crossfade pattern used on the Destination detail hero.
 */
export default function AboutIntroduction({ heading, description, images = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (images.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, ROTATE_MS);
    return () => clearInterval(timer);
  }, [images.length]);

  return (
    <section className="py-16">
      <Container className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-light-accent">
          {images.map((img, i) => (
            <img
              key={img.id ?? i}
              src={img.url}
              alt={img.alt_text || heading}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out ${
                i === activeIndex ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
          {images.length > 1 && (
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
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
        <div>
          <h2 className="mb-3 text-xl font-semibold text-deep-navy md:text-2xl">{heading}</h2>
          <p className="leading-relaxed text-text-secondary">{description}</p>
        </div>
      </Container>
    </section>
  );
}