import { Link } from 'react-router-dom';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&q=80&w=800';

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function BlogCard({ post }) {
  const imageUrl = 
    (typeof post.cover_image === 'string' ? post.cover_image : post.cover_image?.url) || 
    FALLBACK_IMAGE;

  return (
    <Link to={`/blog/${post.slug}`} className="group block">
      {/* Image container wrapped with relative positioning */}
      <div className="mb-3 aspect-[16/10] overflow-hidden bg-light-accent relative">
        <img
          src={imageUrl}
          alt={post.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        
        {/* Excerpt overlay contained inside the image box */}
        {post.excerpt && (
          <div className="absolute inset-0 bg-gradient-to-t from-deep-navy/90 via-deep-navy/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-4 flex flex-col justify-end">
            <p className="text-xs text-white line-clamp-3 leading-relaxed">
              {post.excerpt}
            </p>
          </div>
        )}
      </div>

      {post.category?.[0]?.name || post.category?.name ? (
        <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-blue">
          {post.category?.[0]?.name || post.category?.name}
        </span>
      ) : null}

      <h3 className="mt-1 mb-1 line-clamp-2 text-sm font-semibold leading-snug text-deep-navy transition-colors group-hover:text-brand-blue">
        {post.title}
      </h3>

      <p className="text-xs text-text-secondary">
        {formatDate(post.published_at)}
        {post.read_time ? ` · ${post.read_time} min` : ''}
      </p>
    </Link>
  );
}