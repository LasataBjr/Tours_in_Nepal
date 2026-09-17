import api from "../../../api/axios";
import { ENDPOINTS } from "../../../api/endpoints";

export const getDestinations = async () => {
    const response = await api.get(ENDPOINTS.PUBLIC.DESTINATIONS);

    return response.data;
};

export const getDestination = async (slug) => {
    const response = await api.get(
        ENDPOINTS.PUBLIC.DESTINATION_DETAIL(slug)
    );

    return response.data;
};