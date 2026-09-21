import Container from '../../../components/common/Container';

export default function AboutStatistics({
  yearsExperience,
  travelersServed,
  destinationsCovered,
  localGuides,
  averageRating,
}) {
  const stats = [
    { value: yearsExperience && `${yearsExperience}+`, label: 'Years experience' },
    { value: travelersServed && `${travelersServed.toLocaleString()}+`, label: 'Travelers served' },
    { value: destinationsCovered, label: 'Destinations' },
    { value: localGuides, label: 'Local guides' },
    { value: averageRating && `${averageRating}★`, label: 'Average rating' },
  ].filter((s) => s.value !== undefined && s.value !== null);

  if (stats.length === 0) return null;

  return (
    <section className="bg-deep-navy py-12">
      <Container>
        <div
          className="grid gap-6 text-center"
          style={{ gridTemplateColumns: `repeat(${Math.min(stats.length, 5)}, minmax(0, 1fr))` }}
        >
          {stats.map((stat) => (
            <div key={stat.label}>
              <p className="text-2xl font-bold text-white md:text-3xl">{stat.value}</p>
              <p className="mt-1 text-xs text-white/70">{stat.label}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}