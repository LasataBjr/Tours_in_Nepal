import api from '../../../api/axios';
import { ENDPOINTS } from '../../../api/endpoints';

export async function getPublicPackages() {
    const response = await api.get(ENDPOINTS.PUBLIC.PACKAGES);

    // Support Laravel responses with or without a "data" wrapper.
    return response.data?.data ?? response.data;
}