import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

export const pageService = {
    async getAllPages() {
        const response = await api.get(ENDPOINTS.ADMIN.PAGES.INDEX);
        return response.data.data;
    },

    async getPageById(id) {
        const response = await api.get(ENDPOINTS.ADMIN.PAGES.SHOW(id));
        return response.data.data;
    },

    async updatePage(id, data) {
        const response = await api.put(ENDPOINTS.ADMIN.PAGES.UPDATE(id), data);
        return response.data;
    }
};