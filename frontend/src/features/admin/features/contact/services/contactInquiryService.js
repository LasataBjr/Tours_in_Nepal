import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

const CONTACT_INQUIRIES = ENDPOINTS.ADMIN.CONTACT_INQUIRIES;

export const contactInquiryService = {
    async getAll(params = {}) {
        const response = await api.get(CONTACT_INQUIRIES.INDEX, {
            params,
        });

        return response.data;
    },

    async getById(id) {
        const response = await api.get(CONTACT_INQUIRIES.SHOW(id));

        return response.data;
    },

    async updateStatus(id, status) {
        const response = await api.patch(
            CONTACT_INQUIRIES.UPDATE_STATUS(id),
            { status }
        );

        return response.data;
    },
};