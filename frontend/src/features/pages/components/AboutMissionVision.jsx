import Container from '../../../components/common/Container';

export default function AboutMissionVision({ mission, vision }) {
  return (
    <section className="py-16">
      <Container className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-surface p-6">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-brand-blue">Mission</p>
          <p className="leading-relaxed text-text-secondary">{mission}</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-6">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-brand-blue">Vision</p>
          <p className="leading-relaxed text-text-secondary">{vision}</p>
        </div>
      </Container>
    </section>
  );
}