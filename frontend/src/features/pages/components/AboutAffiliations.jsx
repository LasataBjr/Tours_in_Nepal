import Container from '../../../components/common/Container';

const AFFILIATIONS = [
  { id: 1, name: 'Nepal Tourism Board', logo: 'http://localhost/Tours-in-Nepal/backend/public/storage/pages/about/NTB.png' }, // match actual extension
  { id: 2, name: 'TAAN', logo: 'http://localhost/Tours-in-Nepal/backend/public/storage/pages/about/TAAN.png' },
  { id: 3, name: 'NMA', logo: 'http://localhost/Tours-in-Nepal/backend/public/storage/pages/about/NATTA.png' },
  { id: 4, name: 'KEEP Nepal', logo: 'http://localhost/Tours-in-Nepal/backend/public/storage/pages/about/Keep-Nepal.png' },
  { id: 5, name: 'Sustainable Tourism Network', logo: 'http://localhost/Tours-in-Nepal/backend/public/storage/pages/about/Sustainable-Tourism-Network.png' },
];

function AffiliationBadge({ name, logo }) {
  return (
    <div className="mx-4 flex h-16 w-32 flex-shrink-0 items-center justify-center rounded-xl border border-border bg-surface px-4 grayscale transition hover:grayscale-0">
      {logo ? (
        <img src={logo} alt={name} className="max-h-8 max-w-full object-contain" />
      ) : (
        <span className="text-center text-[10px] font-bold leading-tight text-text-secondary">
          {name}
        </span>
      )}
    </div>
  );
}


export default function AboutAffiliations() {
  // Duplicate the list so the loop is seamless (animates -50%, i.e. exactly
  // one full set of items, then resets invisibly).
  const loopItems = [...AFFILIATIONS, ...AFFILIATIONS];

  return (
    <section className="overflow-hidden py-16">
      <Container>
        <h2 className="mb-2 text-center text-xl font-semibold text-deep-navy md:text-2xl">
          We are affiliated with
        </h2>
        <p className="mb-10 text-center text-sm text-text-secondary">
          Proud members and partners of leading tourism organizations in Nepal
        </p>
      </Container>

      <div className="relative">
        <div className="flex w-max animate-marquee">
          {loopItems.map((item, i) => (
            <AffiliationBadge key={`${item.id}-${i}`} name={item.name} logo={item.logo} />
          ))}
        </div>
        
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-page-bg to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-page-bg to-transparent" />
      </div>
    </section>
  );
}