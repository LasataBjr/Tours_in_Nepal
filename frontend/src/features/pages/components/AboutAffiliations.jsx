import Container from '../../../components/common/Container';

const AFFILIATIONS = [
  {
    id: 1,
    acronym: 'NTB',
    name: 'Nepal Tourism Board',
    description:
      'A national partnership between the government and the private sector for promotion and marketing.',
    logo: 'http://localhost/Tours-in-Nepal/backend/public/storage/pages/about/NTB.png',
  },
  {
    id: 2,
    acronym: 'NATTA',
    name: 'Nepal Association of Tour and Travel Agents',
    description:
      'The primary trade association representing mainstream travel and tour operators.',
    logo: 'http://localhost/Tours-in-Nepal/backend/public/storage/pages/about/NATTA.png',
  },
  {
    id: 3,
    acronym: 'TAAN',
    name: "Trekking Agencies' Association of Nepal",
    description:
      'The main umbrella organization specifically for agencies handling trekking and adventure travel.',
    logo: 'http://localhost/Tours-in-Nepal/backend/public/storage/pages/about/TAAN.png',
  },

  {
    id: 4,
    acronym: 'KEEP Nepal',
    name: 'Kathmandu Environmental Education Project',
    description:
      'A non-profit organization dedicated to environmental education and sustainable tourism practices.',
    logo: 'http://localhost/Tours-in-Nepal/backend/public/storage/pages/about/Keep-Nepal.png',
  },

  {
    id: 5,
    acronym: 'STN',
    name: 'Sustainable Tourism Network',
    description:
      'A network of tourism stakeholders committed to promoting sustainable and responsible tourism practices.',
    logo: 'http://localhost/Tours-in-Nepal/backend/public/storage/pages/about/Sustainable-Tourism-Network.png',
  },
];

function AffiliationBadge({ acronym, name, logo }) {
  return (
    <div
      title={name}
      className="mx-5 flex h-24 w-48 flex-shrink-0 items-center justify-center rounded-xl border border-border bg-surface px-6 transition-shadow duration-300 hover:shadow-md"
    >
      {logo ? (
        <img src={logo} alt={name} className="max-h-14 max-w-full object-contain" />
      ) : (
        <span className="text-center text-xl font-bold leading-tight text-deep-navy">
          {acronym}
        </span>
      )}
    </div>
  );
}

export default function AboutAffiliations() {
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

      <div className="relative mb-10">
        <div className="flex w-max animate-marquee">
          {loopItems.map((item, i) => (
            <AffiliationBadge key={`${item.id}-${i}`} {...item} />
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-page-bg to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-page-bg to-transparent" />
      </div>

      <Container>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {AFFILIATIONS.map((org) => (
            <div key={org.id} className="rounded-xl border border-border bg-surface p-5">
              <p className="mb-1 text-xs font-bold uppercase tracking-wider text-brand-blue">
                {org.acronym}
              </p>
              <p className="mb-2 text-sm font-semibold text-deep-navy">{org.name}</p>
              <p className="text-xs leading-relaxed text-text-secondary">{org.description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}