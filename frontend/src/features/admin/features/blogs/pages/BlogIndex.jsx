import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiBookOpen, FiEye } from "react-icons/fi";
import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";
import { usePageTitle } from "../../../context/PageTitleContext";

export default function BlogIndexAdmin() {
  usePageTitle('Blogs', 'Manage all blog posts');
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState(null);

  // Fetch blogs on component mount
  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      setLoading(true);

      const response = await api.get(ENDPOINTS.ADMIN.BLOG_POSTS.INDEX);
      
      // Debug log to inspect the precise backend payload structure
      console.log("BLOG API RESPONSE:", response.data);

      const result = response.data;

      // Safely unwrap standard arrays, wrapped API responses, or Laravel Paginated structures
      const blogList =
        result.data?.data ??
        result.data ??
        result;

      setBlogs(Array.isArray(blogList) ? blogList : []);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch blogs:", err);
      setError("Failed to load blogs. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this blog post?")) return;

    try {
      const deleteEndpoint =
        typeof ENDPOINTS.ADMIN.BLOG_POSTS.DELETE === "function"
          ? ENDPOINTS.ADMIN.BLOG_POSTS.DELETE(id)
          : `${ENDPOINTS.ADMIN.BLOG_POSTS.INDEX}/${id}`;

      await api.delete(deleteEndpoint);

      // Functional state update ensures atomic state mutation
      setBlogs((currentBlogs) => currentBlogs.filter((blog) => blog.id !== id));
    } catch (err) {
      console.error("Failed to delete blog:", err);
      alert("Failed to delete the blog post.");
    }
  };

  const filteredBlogs = blogs.filter((blog) =>
    blog.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-deep-navy">Blog Management</h1>
          <p className="text-sm text-text-secondary">
            Create, edit, and organize travel stories, guides, and updates.
          </p>
        </div>
        <Link
          to="/admin/blog-posts/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-blue/90"
        >
          <FiPlus className="h-5 w-5" />
          Create Blog
        </Link>
      </div>

      {/* Search & Filters Bar */}
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-4 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" />
          <input
            type="text"
            placeholder="Search blogs by title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-border bg-background py-2 pl-10 pr-4 text-sm text-deep-navy placeholder:text-text-secondary/60 focus:border-brand-blue focus:outline-none focus:ring-1 focus:ring-brand-blue"
          />
        </div>
        <div className="text-sm text-text-secondary hidden sm:block">
          Total Blogs: <span className="font-semibold text-deep-navy">{blogs.length}</span>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Content Table / Grid */}
      <div className="rounded-2xl border border-border bg-surface shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-text-secondary">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-blue border-t-transparent" />
            <span className="ml-3 text-sm font-medium">Loading blogs...</span>
          </div>
        ) : filteredBlogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="rounded-full bg-light-accent p-4 text-brand-blue mb-3">
              <FiBookOpen className="h-8 w-8" />
            </div>
            <h3 className="text-base font-semibold text-deep-navy">No blogs found</h3>
            <p className="text-sm text-text-secondary max-w-sm mt-1">
              Get started by creating your first blog article for Tours in Nepal.
            </p>
            <Link
              to="/admin/blogs/create"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-light-accent px-4 py-2 text-sm font-semibold text-brand-blue transition hover:bg-light-accent/80"
            >
              <FiPlus className="h-4 w-4" />
              Create New Blog
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-background/50 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  <th className="py-3 px-6">Title</th>
                  <th className="py-3 px-6">Category</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6">Created At</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm text-deep-navy">
                {filteredBlogs.map((blog) => (
                  <tr key={blog.id} className="transition hover:bg-background/40">
                    <td className="py-4 px-6 font-medium max-w-xs truncate">
                      {blog.title}
                    </td>
                    <td className="py-4 px-6 text-text-secondary">
                        {Array.isArray(blog.categories) && blog.categories.length > 0
                        ? blog.categories.map((category) => category.name).join(", ")
                        : blog.category?.name || "Uncategorized"}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          blog.status === "published"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {blog.status || "Draft"}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-text-secondary text-xs">
                      {blog.created_at
                        ? new Date(blog.created_at).toLocaleDateString()
                        : "N/A"}
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      {/* View Action Link */}
                      <Link
                        to={`/admin/blog-posts/${blog.id}`}
                        aria-label="View blog"
                        className="inline-flex items-center justify-center rounded-lg border border-border p-2 text-text-secondary transition hover:bg-light-accent hover:text-brand-blue"
                      >
                        <FiEye className="h-4 w-4" />
                      </Link>
                      {/* Edit Action Link */}
                      <Link
                        to={`/admin/blog-posts/edit/${blog.id}`}
                        aria-label="Edit blog"
                        className="inline-flex items-center justify-center rounded-lg border border-border p-2 text-text-secondary transition hover:bg-light-accent hover:text-brand-blue"
                      >
                        <FiEdit2 className="h-4 w-4" />
                      </Link>
                      {/* Delete Action Button */}
                      <button
                        type="button"
                        onClick={() => handleDelete(blog.id)}
                        aria-label="Delete blog"
                        className="inline-flex items-center justify-center rounded-lg border border-border p-2 text-text-secondary transition hover:bg-red-50 hover:text-red-600"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}