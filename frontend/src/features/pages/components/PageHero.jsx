export default function PageHero({ title, subtitle, banner }) {
  return (
    <section className="relative flex h-80 items-center justify-center overflow-hidden bg-primary-btn text-center md:h-[26rem]">
      {banner?.url && (
        <>
          <img
            src={banner.url}
            alt={banner.alt_text || title}
            className="absolute inset-0 h-full w-full object-cover"
          />
       
          <div className="absolute inset-0 bg-gradient-to-t from-primary-btn/70 via-primary-btn/30 to-primary-btn/40" />
        </>
      )}

      <div className="relative z-10 animate-hero-fade-up px-4">
        {subtitle && (
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-white/85 md:text-base">
            {subtitle}
          </p>
        )}
        <h1 className="text-4xl font-bold leading-tight text-white md:text-6xl">{title}</h1>
      </div>
    </section>
  );
}