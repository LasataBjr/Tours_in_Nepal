import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

export async function getPackagePricings(packageId) {
    const response = await api.get(
        ENDPOINTS.ADMIN.PRICINGS.INDEX(packageId)
    );

    return response.data;
}

export async function createPackagePricing(packageId, data) {
    const response = await api.post(
        ENDPOINTS.ADMIN.PRICINGS.STORE(packageId),
        data
    );

    return response.data;
}

export async function updatePackagePricing(pricingId, data) {
    const response = await api.put(
        ENDPOINTS.ADMIN.PRICINGS.UPDATE(pricingId),
        data
    );

    return response.data;
}

export async function deletePackagePricing(pricingId) {
    const response = await api.delete(
        ENDPOINTS.ADMIN.PRICINGS.DELETE(pricingId)
    );

    return response.data;
}