import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

export async function getAdminDestinations(params = {}) {
    const response = await api.get(
        ENDPOINTS.ADMIN.DESTINATIONS.INDEX,
        { params }
    );

    return response.data;
}

export async function getAdminDestination(id) {
    const response = await api.get(
        ENDPOINTS.ADMIN.DESTINATIONS.SHOW(id)
    );

    return response.data;
}

export async function createAdminDestination(data) {
    const response = await api.post(
        ENDPOINTS.ADMIN.DESTINATIONS.STORE,
        data
    );

    return response.data;
}

export async function updateAdminDestination(id, data) {
    const response = await api.put(
        ENDPOINTS.ADMIN.DESTINATIONS.UPDATE(id),
        data
    );

    return response.data;
}

export async function deleteAdminDestination(id) {
    const response = await api.delete(
        ENDPOINTS.ADMIN.DESTINATIONS.DELETE(id)
    );

    return response.data;
}