import axios from '../../../api/axios';
import { ENDPOINTS } from "../../../api/endpoints";

export const packageService = {
  // Fetch paginated package list (corresponds to GET /api/v1/packages)
  async getPackages(params = {}) {
    const response = await axios.get(ENDPOINTS.PUBLIC.PACKAGES, { params });
    // Laravel resource structure typically wraps collections in .data
    // and pagination info in .meta or links. Returning response.data 
    // gives you { success, data: [...], meta: {...} }
    return response.data;
  },

  // Fetch a single package by its slug (corresponds to GET /api/v1/packages/{slug})
  async getPackageBySlug(slug) {
    if (!slug) throw new Error('Package slug is required');
    const response = await axios.get(ENDPOINTS.PUBLIC.PACKAGE_DETAIL(slug));
    return response.data;
  },
};