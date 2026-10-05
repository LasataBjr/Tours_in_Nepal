import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

/**
 * Get all departures for a package
 */
export async function getPackageDepartures(packageId) {
    const response = await api.get(
        ENDPOINTS.ADMIN.DEPARTURES.INDEX(packageId)
    );

    return response.data;
}

/**
 * Create a departure for a package
 */
export async function createPackageDeparture(packageId, data) {
    const response = await api.post(
        ENDPOINTS.ADMIN.DEPARTURES.STORE(packageId),
        data
    );

    return response.data;
}

/**
 * Update an existing departure
 */
export async function updatePackageDeparture(departureId, data) {
    const response = await api.put(
        ENDPOINTS.ADMIN.DEPARTURES.UPDATE(departureId),
        data
    );

    return response.data;
}

/**
 * Delete an existing departure
 */
export async function deletePackageDeparture(departureId) {
    const response = await api.delete(
        ENDPOINTS.ADMIN.DEPARTURES.DELETE(departureId)
    );

    return response.data;
}