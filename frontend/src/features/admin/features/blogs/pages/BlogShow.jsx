import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { FiArrowLeft, FiEdit2, FiCalendar, FiUser, FiTag, FiFileText } from "react-icons/fi";
import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";
import { usePageTitle } from "../../../context/PageTitleContext";

export default function BlogShowAdmin() {
  usePageTitle('Blog Details', 'View and manage this blog post');
  const { id } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch single blog post on mount
  useEffect(() => {
    const fetchBlogPost = async () => {
      try {
        setLoading(true);
        const response = await api.get(ENDPOINTS.ADMIN.BLOG_POSTS.SHOW(id));
        setPost(response.data.data);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch blog post details:", err);
        setError("Failed to load blog post. It may have been deleted or doesn't exist.");
      } finally {
        setLoading(false);
      }
    };

    fetchBlogPost();
  }, [id]);

  // Helper to clean up empty list items or trailing empty paragraphs from the rich text editor
    const cleanHtmlContent = (htmlString) => {
        if (!htmlString) return "";
        return htmlString
            .replace(/<li>\s*<p>\s*<\/p>\s*<\/li>/g, "") // Remove empty list tags
            .replace(/<ul>\s*<\/ul>/g, "")              // Remove empty lists
            .replace(/<p>\s*<\/p>/g, "");                // Remove empty paragraphs
    };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-blue border-t-transparent" />
        <span className="ml-3 text-sm font-medium text-text-secondary">Loading blog article...</span>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="space-y-4 p-6 max-w-3xl mx-auto text-center">
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error || "Blog post not found."}
        </div>
        <Link
          to="/admin/blogs"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-blue/90"
        >
          <FiArrowLeft className="h-4 w-4" /> Back to Blog List
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 max-w-4xl mx-auto">
      {/* Top Header Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/blog-posts"
            className="inline-flex items-center justify-center rounded-xl border border-border p-2 text-text-secondary transition hover:bg-light-accent hover:text-brand-blue"
          >
            <FiArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-deep-navy">View Blog Article</h1>
            <p className="text-sm text-text-secondary">Preview details and metadata of this post.</p>
          </div>
        </div>
        <Link
          to={`/admin/blog-posts/edit/${post.id}`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-blue/90"
        >
          <FiEdit2 className="h-4 w-4" />
          Edit Article
        </Link>
      </div>

      {/* Main Container */}
      <div className="rounded-2xl border border-border bg-surface shadow-sm overflow-hidden p-6 space-y-6">
        
        {/* Title and Status Bar */}
        <div className="space-y-3 border-b border-border pb-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                post.status === "published"
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-amber-50 text-amber-700 border border-amber-200"
              }`}
            >
              {post.status ? post.status.toUpperCase() : "DRAFT"}
            </span>
            <span className="text-xs text-text-secondary">
              Slug: <code className="bg-background px-2 py-1 rounded text-deep-navy">{post.slug}</code>
            </span>
          </div>

          <h2 className="text-3xl font-extrabold text-deep-navy">{post.title}</h2>

          {/* Meta Info Bar (Author, Date, Categories) */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-text-secondary pt-2">
            <div className="flex items-center gap-1.5">
              <FiUser className="h-4 w-4 text-brand-blue" />
              <span>{post.author?.name || "Admin"}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <FiCalendar className="h-4 w-4 text-brand-blue" />
              <span>{post.created_at ? new Date(post.created_at).toLocaleDateString() : "N/A"}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <FiTag className="h-4 w-4 text-brand-blue" />
              <span>
                {post.categories && post.categories.length > 0
                  ? post.categories.map((c) => c.name).join(", ")
                  : "Uncategorized"}
              </span>
            </div>
          </div>
        </div>

        {/* Featured Image Preview (if present) */}
        {post.featured_media && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">Featured Media</h3>
            <div className="rounded-xl overflow-hidden border border-border max-h-80 bg-background flex items-center justify-center">
              <img
                src={post.featured_media.url || post.featured_media.file_path}
                alt={post.featured_media.alt_text || post.title}
                className="w-full h-auto object-cover max-h-80"
              />
            </div>
          </div>
        )}

        {/* Excerpt Section */}
        {post.excerpt && (
          <div className="rounded-xl bg-background p-4 border border-border space-y-1">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">Excerpt</h3>
            <p className="text-sm text-deep-navy italic">{post.excerpt}</p>
          </div>
        )}

        {/* Content Body */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">Article Content</h3>
          <div className="prose prose-slate max-w-none rounded-xl border border-border bg-background p-5 text-deep-navy" dangerouslySetInnerHTML={{ __html: post.content || "", }} />
        </div>

        {/* SEO Meta Information section */}
        {(post.meta_title || post.meta_description) && (
          <div className="border-t border-border pt-6 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">SEO Details</h3>
            <div className="grid grid-cols-1 gap-3 rounded-xl bg-background p-4 border border-border text-xs">
              {post.meta_title && (
                <div>
                  <span className="font-semibold text-deep-navy">Meta Title: </span>
                  <span className="text-text-secondary">{post.meta_title}</span>
                </div>
              )}
              {post.meta_description && (
                <div>
                  <span className="font-semibold text-deep-navy">Meta Description: </span>
                  <span className="text-text-secondary">{post.meta_description}</span>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}