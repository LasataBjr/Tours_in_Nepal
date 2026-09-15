import PackageCard from './PackageCard';
import EmptyState from '../../../components/feedback/EmptyState';

export default function PackageGrid({ packages = [] }) {
  if (packages.length === 0) {
    return (
      <EmptyState
        title="No packages found"
        message="We couldn't find any travel packages matching your criteria right now. Please check back later."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {packages.map((pkg) => (
        <PackageCard key={pkg.id} pkg={pkg} />
      ))}
    </div>
  );
}