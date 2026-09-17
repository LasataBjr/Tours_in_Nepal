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
  const imageUrl = post.cover_image?.url || FALLBACK_IMAGE;

  return (
    <Link to={`/blog/${post.slug}`} className="group block">
      <div className="mb-3 aspect-[16/10] overflow-hidden rounded-xl bg-light-accent">
        <img
          src={imageUrl}
          alt={post.cover_image?.alt_text || post.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      {post.category?.name && (
        <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-blue">
          {post.category.name}
        </span>
      )}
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