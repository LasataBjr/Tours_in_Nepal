import { useState, useEffect, useRef } from "react";

const AUTO_ADVANCE_MS = 5000;

/**
 * Auto-rotating hero gallery with visual enhancements for inconsistent photography.
 * Combines cover and gallery images into a single slider. Pauses on hover.
 */
export default function PackageGallerySlider({ cover, gallery = [], title }) {
  const images = [
    ...(cover ? [{ id: "cover", url: cover.url, alt_text: cover.alt_text }] : []),
    ...gallery,
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (images.length <= 1 || isPaused) return;

    timerRef.current = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, AUTO_ADVANCE_MS);

    return () => clearInterval(timerRef.current);
  }, [images.length, isPaused]);

  if (images.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl bg-light-accent">
        <span className="text-text-secondary text-sm">No images available</span>
      </div>
    );
  }

  return (
    <div
      className="space-y-3"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Main slide area */}
      <div className="relative aspect-[16/7] overflow-hidden rounded-2xl bg-light-accent shadow-xs">
        {images.map((img, i) => (
          <div key={img.id ?? i} className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${i === activeIndex ? "opacity-100 z-10" : "opacity-0 z-0"}`}>
            <img
              src={img.url}
              alt={img.alt_text || title}
              className="h-full w-full object-cover filter contrast-[1.03] saturate-[1.05]"
              loading={i === 0 ? "eager" : "lazy"}
            />
            {/* Subtle gradient overlay to make dull photos look cinematic and boost contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10 pointer-events-none" />
          </div>
        ))}

        {/* Prev / next arrows */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setActiveIndex((prev) => (prev - 1 + images.length) % images.length)
              }
              aria-label="Previous image"
              className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-deep-navy shadow-md backdrop-blur-sm transition hover:bg-white"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev + 1) % images.length)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-deep-navy shadow-md backdrop-blur-sm transition hover:bg-white"
            >
              ›
            </button>

            {/* Dot indicators */}
            <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-1.5">
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  aria-label={`Go to image ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all shadow-xs ${
                    i === activeIndex ? "w-5 bg-white" : "w-1.5 bg-white/60"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Thumbnail row */}
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {images.slice(0, 6).map((img, i) => (
            <button
              key={img.id ?? i}
              type="button"
              onClick={() => setActiveIndex(i)}
              className={`aspect-square overflow-hidden rounded-lg bg-light-accent ring-2 transition ${
                i === activeIndex ? "ring-brand-blue" : "ring-transparent hover:ring-border"
              }`}
            >
              <img
                src={img.url}
                alt={img.alt_text || title}
                loading="lazy"
                className="h-full w-full object-cover filter contrast-[1.02]"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}