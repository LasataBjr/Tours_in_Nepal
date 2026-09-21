export default function PageHero({ title, subtitle, banner }) {
  return (
    <section className="relative flex h-56 items-center justify-center overflow-hidden  text-center md:h-64">
      {banner?.url && (
        <>
          <img
            src={banner.url}
            alt={banner.alt_text || title}
            className="absolute inset-0 h-full w-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-primary-btn/60" />
        </>
      )}
      <div className="relative z-10">
        {subtitle && (
          <p className="mb-1 text-lg font-semibold uppercase tracking-widest text-white/80">
            {subtitle}
          </p>
        )}
        <h1 className="text-5xl font-bold text-white md:text-4xl">{title}</h1>
      </div>
    </section>
  );
}