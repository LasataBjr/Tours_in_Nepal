import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

/**
 * Get all itinerary days for a package.
 */
export async function getPackageItineraries(packageId) {
    const response = await api.get(
        ENDPOINTS.ADMIN.ITINERARIES.INDEX(packageId)
    );

    return response.data;
}

/**
 * Create a new itinerary day.
 */
export async function createPackageItinerary(packageId, data) {
    const response = await api.post(
        ENDPOINTS.ADMIN.ITINERARIES.STORE(packageId),
        data
    );

    return response.data;
}

/**
 * Update an existing itinerary day.
 */
export async function updatePackageItinerary(itineraryId, data) {
    const response = await api.put(
        ENDPOINTS.ADMIN.ITINERARIES.UPDATE(itineraryId),
        data
    );

    return response.data;
}

/**
 * Delete an itinerary day.
 */
export async function deletePackageItinerary(itineraryId) {
    const response = await api.delete(
        ENDPOINTS.ADMIN.ITINERARIES.DELETE(itineraryId)
    );

    return response.data;
}