import axios from '../../../api/axios';
import { ENDPOINTS } from "../../../api/endpoints";

export const pageService = {
  // Fetch static CMS page by slug (corresponds to GET /api/v1/pages/{slug})
  async getPageBySlug(slug) {
    if (!slug) throw new Error('Page slug is required');
    const response = await axios.get(ENDPOINTS.PUBLIC.PAGE_DETAIL(slug));
    
    return response.data;
  },

  // Convenience method specifically for the About Us page
  async getAboutPage() {
    const response = await axios.get(ENDPOINTS.PUBLIC.ABOUT_PAGE);
    return response.data;
  },
};