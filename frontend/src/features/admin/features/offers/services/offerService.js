import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

export const offerService = {
    // Get all offers
    async getOffers(params = {}) {
        const response = await api.get(
            ENDPOINTS.ADMIN.OFFERS.INDEX,
            {
                params,
            }
        );

        return response.data;
    },

    // Get single offer
    async getOffer(id) {
        const response = await api.get(
            ENDPOINTS.ADMIN.OFFERS.SHOW(id)
        );

        return response.data;
    },

    // Create offer
    async createOffer(data) {
        const response = await api.post(
            ENDPOINTS.ADMIN.OFFERS.STORE,
            data
        );

        return response.data;
    },

    // Update offer
    async updateOffer(id, data) {
        const response = await api.put(
            ENDPOINTS.ADMIN.OFFERS.UPDATE(id),
            data
        );

        return response.data;
    },

    // Deactivate offer
    async deactivateOffer(id) {
        const response = await api.delete(
            ENDPOINTS.ADMIN.OFFERS.DELETE(id)
        );

        return response.data;
    },
};