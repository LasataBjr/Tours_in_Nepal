import DestinationCard from './DestinationCard';

export default function DestinationGrid({ destinations = [] }) {
  if (!destinations.length) {
    return (
      <div className="rounded-2xl border border-border bg-surface py-16 text-center">
        <p className="text-sm text-text-secondary">No destinations found.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {destinations.map((destination) => (
        <DestinationCard key={destination.id} destination={destination} />
      ))}
    </div>
  );
}