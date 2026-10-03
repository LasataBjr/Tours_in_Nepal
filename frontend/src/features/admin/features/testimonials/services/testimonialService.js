import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

const BASE_URL = ENDPOINTS.ADMIN.TESTIMONIALS || "/admin/testimonials";

export const testimonialService = {
    // GET /api/admin/testimonials (List with optional search/filters)
    getAll: async (params) => {
        const response = await api.get(BASE_URL, { params });
        return response.data;
    },

    // GET /api/admin/testimonials/{id} (Single detail)
    getById: async (id) => {
        const response = await api.get(`${BASE_URL}/${id}`);
        return response.data;
    },

    // POST /api/admin/testimonials (Store new)
    create: async (data) => {
        const response = await api.post(BASE_URL, data);
        return response.data;
    },

    // PUT/PATCH /api/admin/testimonials/{id} (Update)
    update: async (id, data) => {
        const response = await api.put(`${BASE_URL}/${id}`, data);
        return response.data;
    },

    // DELETE /api/admin/testimonials/{id} (Destroy)
    delete: async (id) => {
        const response = await api.delete(`${BASE_URL}/${id}`);
        return response.data;
    },
};