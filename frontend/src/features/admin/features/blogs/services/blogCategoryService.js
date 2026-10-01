import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

export async function getBlogCategories() {
  const response = await api.get(ENDPOINTS.PUBLIC.BLOG_CATEGORIES);
  return response.data;
}