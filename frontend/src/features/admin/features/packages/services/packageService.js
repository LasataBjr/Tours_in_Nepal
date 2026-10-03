import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

/**
 * Get paginated packages for the admin panel.
 */
export async function getPackages(params = {}) {
    const response = await api.get(ENDPOINTS.ADMIN.ADMIN_PACKAGES, {
        params,
    });

    return response.data;
}

/**
 * Get a single package by ID.
 */
export async function getPackage(id) {
    const response = await api.get(
        `${ENDPOINTS.ADMIN.ADMIN_PACKAGES}/${id}`
    );

    return response.data;
}

/**
 * Create a new package.
 */
export async function createPackage(data) {
    const response = await api.post(
        ENDPOINTS.ADMIN.ADMIN_PACKAGES,
        data
    );

    return response.data;
}

/**
 * Update an existing package.
 */
export async function updatePackage(id, data) {
    const response = await api.put(
        `${ENDPOINTS.ADMIN.ADMIN_PACKAGES}/${id}`,
        data
    );

    return response.data;
}

/**
 * Archive a package.
 */
export async function archivePackage(id) {
    const response = await api.delete(
        `${ENDPOINTS.ADMIN.ADMIN_PACKAGES}/${id}`
    );

    return response.data;
}