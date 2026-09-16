import { useSearchParams } from 'react-router-dom';

export default function PackageFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get('search') || '';
  const selectedCategory = searchParams.get('category') || '';
  const selectedDifficulty = searchParams.get('difficulty') || '';

  // Update query parameters dynamically
  const handleFilterChange = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    // Reset to page 1 on filter change if pagination is used
    newParams.delete('page');
    setSearchParams(newParams);
  };

  const handleClearFilters = () => {
    setSearchParams({});
  };

  return (
    <div className="mb-8 rounded-2xl border border-border bg-surface p-4 shadow-xs md:p-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Search input */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-text-secondary">
            Search Packages
          </label>
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="e.g., Everest, Annapurna..."
              className="w-full rounded-xl border border-border bg-page-bg px-3.5 py-2.5 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleFilterChange('search', '')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-secondary hover:text-deep-navy"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Category Filter (Example mock categories or dynamic) */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-text-secondary">
            Category
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            className="w-full rounded-xl border border-border bg-page-bg px-3.5 py-2.5 text-sm text-deep-navy outline-none transition focus:border-brand-blue capitalize"
          >
            <option value="">All Categories</option>
            <option value="trekking">Trekking</option>
            <option value="expedition">Expedition</option>
            <option value="cultural">Cultural Tour</option>
          </select>
        </div>

        {/* Difficulty Filter */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-text-secondary">
            Difficulty
          </label>
          <select
            value={selectedDifficulty}
            onChange={(e) => handleFilterChange('difficulty', e.target.value)}
            className="w-full rounded-xl border border-border bg-page-bg px-3.5 py-2.5 text-sm text-deep-navy outline-none transition focus:border-brand-blue capitalize"
          >
            <option value="">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="moderate">Moderate</option>
            <option value="challenging">Challenging</option>
            <option value="strenuous">Strenuous</option>
          </select>
        </div>
      </div>

      {/* Clear filters trigger if any filter is active */}
      {(searchQuery || selectedCategory || selectedDifficulty) && (
        <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-xs">
          <span className="text-text-secondary">Filters applied</span>
          <button
            type="button"
            onClick={handleClearFilters}
            className="font-semibold text-rose-600 transition hover:underline"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}