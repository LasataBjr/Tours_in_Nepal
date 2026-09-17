import { Link } from 'react-router-dom';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&q=80&w=1200';

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Large highlighted card for the first post in the list — image left,
 * content right. Assumes fields: title, slug, excerpt, cover_image
 * {url, alt_text}, published_at, category {name, slug}, read_time.
 * read_time isn't confirmed against the backend — if it's not a real field,
 * fall back to computing it from word count once full content is available,
 * or drop the "· X min read" segment entirely.
 */
export default function FeaturedBlogCard({ post }) {
  const imageUrl = post.cover_image?.url || FALLBACK_IMAGE;

  return (
    <Link
      to={`/blog/${post.slug}`}
      className="group mb-8 grid grid-cols-1 overflow-hidden rounded-2xl border border-border bg-surface transition-shadow hover:shadow-lg md:grid-cols-[1.3fr_1fr]"
    >
      <div className="aspect-[16/11] overflow-hidden bg-light-accent md:aspect-auto">
        <img
          src={imageUrl}
          alt={post.cover_image?.alt_text || post.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-col justify-center p-6 md:p-8">
        {post.category?.name && (
          <span className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-brand-blue">
            {post.category.name}
          </span>
        )}
        <h2 className="mb-2 text-xl font-semibold leading-snug text-deep-navy transition-colors group-hover:text-brand-blue md:text-2xl">
          {post.title}
        </h2>
        {post.excerpt && (
          <p className="mb-3 line-clamp-2 text-sm leading-relaxed text-text-secondary">
            {post.excerpt}
          </p>
        )}
        <p className="text-xs text-text-secondary">
          {formatDate(post.published_at)}
          {post.read_time ? ` · ${post.read_time} min read` : ''}
        </p>
      </div>
    </Link>
  );
}