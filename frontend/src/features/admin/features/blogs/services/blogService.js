import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

export async function createBlogPost(data) {
    const response = await api.post(ENDPOINTS.ADMIN.BLOG_POSTS.STORE, data);
    return response.data;
}