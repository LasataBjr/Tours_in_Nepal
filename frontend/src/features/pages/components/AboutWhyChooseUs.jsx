import Container from '../../../components/common/Container';

// The mutator on CustomFieldValue handles array-to-JSON encoding on write,
// but the read side can come back as either an already-parsed array or a
// raw JSON string depending on how the API layer serializes it — handle both.
function parseItems(items) {
  if (!items) return [];
  if (Array.isArray(items)) return items;
  try {
    return JSON.parse(items);
  } catch {
    return [];
  }
}

export default function AboutWhyChooseUs({ heading, description, items }) {
  const points = parseItems(items);

  if (points.length === 0) return null;

  return (
    <section className="py-16">
      <Container className="mx-auto max-w-2xl text-center">
        <h2 className="mb-2 text-xl font-semibold text-deep-navy md:text-2xl">{heading}</h2>
        {description && <p className="mb-8 text-sm text-text-secondary">{description}</p>}
        <div className="flex flex-col gap-3 text-left">
          {points.map((point, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-light-accent text-xs font-bold text-brand-blue">
                ✓
              </span>
              <p className="text-sm text-text-secondary">{point}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}