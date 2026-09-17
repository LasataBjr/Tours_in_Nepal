import { useParams, Link } from 'react-router-dom';
import Container from '../../../components/common/Container';
import Loading from '../../../components/feedback/Loading';
import ErrorMessage from '../../../components/feedback/ErrorMessage';
import { useBlog } from '../../../features/blogs/hooks/useBlogs';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&q=80&w=1200';

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function BlogDetails() {
  const { slug } = useParams();
  const { post, loading, error } = useBlog(slug);

  if (loading) {
    return (
      <div className="py-32 text-center">
        <Loading message="Loading article..." size="lg" />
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

  if (!post) return null;

  // Defensive: handles both a plain URL string and a {url, alt_text} object,
  // since we haven't confirmed which shape the Blog model actually returns.
  // Confirm against the real BlogController and simplify once known.
  const imageUrl =
    (typeof post.cover_image === 'string' ? post.cover_image : post.cover_image?.url) ||
    FALLBACK_IMAGE;

  // TODO: reconcile with BlogCard/FeaturedBlogCard, which assume
  // `post.category` (singular object). This file currently assumes
  // `post.categories` (plural array). Pick one against the real API shape.
  const category = post.categories?.[0] || post.category;

  const relatedPosts = post.related_posts || [];

  return (
    <main className="min-h-screen bg-page-bg pb-16 pt-8">
      <Container>
        <div className="mx-auto max-w-3xl">
          {/* Back link */}
          <div className="mb-6">
            <Link
              to="/blog"
              className="inline-flex items-center text-xs font-medium text-text-secondary transition-colors hover:text-brand-blue"
            >
              ← Back to all articles
            </Link>
          </div>

          {/* Header — category as a plain label, not a pill, matching the
              index cards' treatment for visual consistency */}
          <div className="mb-6">
            {category?.name && (
              <span className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-brand-blue">
                {category.name}
              </span>
            )}
            <h1 className="mb-4 text-3xl font-bold leading-tight tracking-tight text-deep-navy md:text-4xl">
              {post.title}
            </h1>

            {/* Author row with avatar, matching the mockup's two-line meta block */}
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-brand-blue text-xs font-semibold text-white">
                {(post.author?.name || 'T')[0]}
              </div>
              <div>
                <p className="text-sm font-semibold text-deep-navy">
                  {post.author?.name || 'TNP Travel Expert'}
                </p>
                <p className="text-xs text-text-secondary">
                  {formatDate(post.published_at)}
                  {post.read_time ? ` · ${post.read_time} min read` : ''}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Hero image */}
        <div className="relative mx-auto mb-10 aspect-[16/7] max-w-4xl overflow-hidden rounded-2xl bg-deep-navy">
          <img
            src={imageUrl}
            alt={post.title}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>

        {/* Body */}
        <div className="mx-auto max-w-3xl">
          {post.excerpt && (
            <p className="mb-6 text-lg font-medium leading-relaxed text-deep-navy">
              {post.excerpt}
            </p>
          )}

          <div
            className="prose prose-slate max-w-none space-y-4 leading-relaxed text-text-secondary"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* Related articles — only renders if the API actually returns
              related posts; not confirmed whether this relationship exists
              yet, so it degrades to nothing rather than a broken/empty section */}
          {relatedPosts.length > 0 && (
            <div className="mt-12 border-t border-border pt-8">
              <p className="mb-4 text-sm font-semibold text-deep-navy">Related articles</p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {relatedPosts.map((related) => (
                  <Link
                    key={related.id}
                    to={`/blog/${related.slug}`}
                    className="group flex items-center gap-3"
                  >
                    <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-light-accent">
                      <img
                        src={
                          (typeof related.cover_image === 'string'
                            ? related.cover_image
                            : related.cover_image?.url) || FALLBACK_IMAGE
                        }
                        alt={related.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="text-sm font-medium leading-snug text-deep-navy transition-colors group-hover:text-brand-blue">
                      {related.title}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </Container>
    </main>
  );
}