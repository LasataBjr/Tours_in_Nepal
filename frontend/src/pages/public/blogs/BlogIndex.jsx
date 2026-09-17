import Container from '../../../components/common/Container';
import Loading from '../../../components/feedback/Loading';
import ErrorMessage from '../../../components/feedback/ErrorMessage';
import { useBlogs } from '../../../features/blogs/hooks/useBlogs';
import BlogGrid from '../../../features/blogs/components/BlogGrid';

export default function BlogIndex() {
  const { posts, categories, loading, error, params, setParams } = useBlogs();

  const handleCategoryChange = (categorySlug) => {
    setParams((prev) => ({
      ...prev,
      category: categorySlug || undefined,
      page: 1,
    }));
  };

  if (loading && posts.length === 0) {
    return (
      <div className="py-32 text-center">
        <Loading message="Loading articles..." size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <Container className="py-20">
        <ErrorMessage message={error} />
      </Container>
    );
  }

  return (
    <main className="min-h-screen bg-page-bg pb-16 pt-8">
      <Container>
        {/* Header */}
        <div className="mb-8">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-brand-blue">
            Stories & Guides
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-deep-navy md:text-4xl">
            Travel Blog & Advice
          </h1>
        </div>

        {/* Category filter — horizontally scrollable single row rather than
            flex-wrap, so it scales cleanly to any number of categories.
            "All Posts" stays pinned via sticky positioning. */}
        {categories.length > 0 && (
          <div className="relative mb-8">
            <div
              className="scrollbar-hide flex gap-2 overflow-x-auto scroll-smooth pb-1"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              <button
                type="button"
                onClick={() => handleCategoryChange(undefined)}
                className={`sticky left-0 z-10 flex-shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors shadow-xs ${
                    !params.category
                    ? 'bg-deep-navy text-white'
                    : 'border border-border bg-surface text-text-secondary hover:text-deep-navy'
                }`}
                >
                All Posts
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.slug)}
                  className={`flex-shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                    params.category === cat.slug
                      ? 'bg-deep-navy text-white'
                      : 'border border-border bg-surface text-text-secondary hover:text-deep-navy'
                  }`}
                >
                  {cat.name} {cat.articles_count !== undefined && `(${cat.articles_count})`}
                </button>
              ))}
            </div>
            <div className="pointer-events-none absolute right-0 top-0 h-full w-10 bg-gradient-to-l from-page-bg to-transparent" />
          </div>
        )}

        {/* Content Grid — featured first post + smaller grid below, per BlogGrid */}
        {posts.length > 0 ? (
          <BlogGrid posts={posts} />
        ) : (
          <div className="rounded-2xl border border-border bg-surface py-16 text-center">
            <p className="text-sm text-text-secondary">
              No articles found matching your criteria.
            </p>
          </div>
        )}
      </Container>
    </main>
  );
}