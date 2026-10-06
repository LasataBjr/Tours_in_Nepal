import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

const categoryService = {
    async getCategories(params = {}) {
        const response = await api.get(
            ENDPOINTS.ADMIN.CATEGORIES.INDEX,
            { params }
        );

        return response.data;
    },

    async getCategory(id) {
        const response = await api.get(
            ENDPOINTS.ADMIN.CATEGORIES.SHOW(id)
        );

        return response.data;
    },

    async createCategory(data) {
        const response = await api.post(
            ENDPOINTS.ADMIN.CATEGORIES.STORE,
            data
        );

        return response.data;
    },

    async updateCategory(id, data) {
        const response = await api.put(
            ENDPOINTS.ADMIN.CATEGORIES.UPDATE(id),
            data
        );

        return response.data;
    },

    async deactivateCategory(id) {
        const response = await api.delete(
            ENDPOINTS.ADMIN.CATEGORIES.DELETE(id)
        );

        return response.data;
    },
};

export default categoryService;