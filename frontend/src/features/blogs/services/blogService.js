import axios from '../../../api/axios';
import { ENDPOINTS } from '../../../api/endpoints';

export const blogService = {
  // Fetch paginated blog posts list (corresponds to GET /api/v1/blog)
  async getPosts(params = {}) {
    const response = await axios.get(ENDPOINTS.PUBLIC.BLOGS, { params });
    return response.data;
  },

  // Fetch a single blog post by its slug (corresponds to GET /api/v1/blog/{slug})
  async getPostBySlug(slug) {
    if (!slug) throw new Error('Blog post slug is required');
    const response = await axios.get(ENDPOINTS.PUBLIC.BLOG_DETAIL(slug));
    return response.data;
  },

  // Fetch blog categories (corresponds to GET /api/v1/blog-categories)
  async getCategories() {
    const response = await axios.get(ENDPOINTS.PUBLIC.BLOG_CATEGORIES);
    return response.data;
  },
};