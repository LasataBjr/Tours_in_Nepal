import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

const customerService = {
    /**
     * Get paginated customers
     */
    async getCustomers(params = {}) {
        const response = await api.get(
            ENDPOINTS.ADMIN.CUSTOMERS.INDEX,
            { params }
        );

        return response.data;
    },

    /**
     * Get single customer 
     */
    async getCustomer(id) {
        const response = await api.get(
            ENDPOINTS.ADMIN.CUSTOMERS.SHOW(id)
        );

        return response.data;
    },

    /**
     * Update customer information
     */
    async updateCustomer(id, data) {
        const response = await api.put(
            ENDPOINTS.ADMIN.CUSTOMERS.UPDATE(id),
            data
        );

        return response.data;
    },
};

export default customerService;