import Container from '../../../components/common/Container';

function parseItems(items) {
  if (!items) return [];
  if (Array.isArray(items)) return items;
  try {
    return JSON.parse(items);
  } catch {
    return [];
  }
}

// Icon set, one per common theme in this kind of content
function CertificateIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="8" r="5" />
      <path d="M8.5 12.5L7 22l5-3 5 3-1.5-9.5" strokeLinejoin="round" />
    </svg>
  );
}
function MapIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 4l-6 2.5v14L9 18l6 2.5 6-2.5v-14L15 6.5 9 4z" strokeLinejoin="round" />
      <path d="M9 4v14M15 6.5v14" />
    </svg>
  );
}
function FlagIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M5 3v18" strokeLinecap="round" />
      <path d="M5 4h13l-3 4 3 4H5" strokeLinejoin="round" />
    </svg>
  );
}
function UsersIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="9" cy="8" r="3" />
      <path d="M3 21v-2a5 5 0 015-5h2a5 5 0 015 5v2" strokeLinecap="round" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M21 21v-1.5a4 4 0 00-3-3.87" strokeLinecap="round" />
    </svg>
  );
}
function HeadsetIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 13v-1a8 8 0 0116 0v1" strokeLinecap="round" />
      <rect x="2" y="13" width="4" height="6" rx="1.5" />
      <rect x="18" y="13" width="4" height="6" rx="1.5" />
      <path d="M20 19v1a3 3 0 01-3 3h-3" strokeLinecap="round" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M5 12l5 5L19 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Matches icon to point by keyword, with a plain checkmark fallback for any
// future point added via CMS that doesn't match a known theme. Content
// stays fully dynamic — only the icon choice uses a bit of pattern matching.
function iconForPoint(text = '') {
  const t = text.toLowerCase();
  if (t.includes('guide') || t.includes('licensed') || t.includes('professional')) return <CertificateIcon />;
  if (t.includes('package') || t.includes('trek') || t.includes('wildlife') || t.includes('cultural')) return <MapIcon />;
  if (t.includes('nepal-based') || t.includes('local team') || t.includes('regional')) return <FlagIcon />;
  if (t.includes('group') || t.includes('tailormade') || t.includes('itinerar')) return <UsersIcon />;
  if (t.includes('support') || t.includes('24/7') || t.includes('dedicated')) return <HeadsetIcon />;
  return <CheckIcon />;
}

export default function AboutWhyChooseUs({ heading, description, items }) {
  const points = parseItems(items);

  if (points.length === 0) return null;

  return (
    <section className="bg-light-accent/40 py-16">
      <Container>
        <div className="mx-auto mb-10 max-w-xl text-center">
          <h2 className="mb-2 text-xl font-semibold text-deep-navy md:text-2xl">{heading}</h2>
          {description && <p className="text-sm text-text-secondary">{description}</p>}
        </div>

        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2">
          {points.map((point, i) => (
            <div
              key={i}
              className="group flex items-start gap-4 rounded-xl border border-border bg-surface p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-blue/50 hover:shadow-md"
            >
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary-btn text-white transition-colors duration-300 group-hover:bg-btn-hover">
                {iconForPoint(point)}
              </span>
              <p className="pt-1.5 text-sm leading-relaxed text-text-secondary">{point}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}