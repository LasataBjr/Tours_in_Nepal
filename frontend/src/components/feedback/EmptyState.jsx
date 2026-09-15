export default function EmptyState({ title = 'No results found', description = 'Try adjusting your filters or search criteria.' }) {
  return (
    <div className="text-center py-16 px-4 bg-surface border border-border rounded-xl my-6">
      <h3 className="text-deep-navy font-medium text-lg mb-1">{title}</h3>
      <p className="text-text-secondary text-sm max-w-sm mx-auto">{description}</p>
    </div>
  );
}