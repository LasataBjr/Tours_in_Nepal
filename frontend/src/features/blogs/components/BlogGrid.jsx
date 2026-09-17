import FeaturedBlogCard from './FeaturedBlogCard';
import BlogCard from './BlogCard';

export default function BlogGrid({ posts = [] }) {
  if (posts.length === 0) return null;

  const [featured, ...rest] = posts;

  return (
    <div>
      <FeaturedBlogCard post={featured} />

      {rest.length > 0 && (
        <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}