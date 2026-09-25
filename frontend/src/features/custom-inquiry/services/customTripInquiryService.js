import api from "../../../api/axios";
import { ENDPOINTS } from "../../../api/endpoints";

export const createCustomTripInquiry = async (formData) => {
    
    const response = await api.post(ENDPOINTS.CUSTOM_INQUIRY.CREATE, formData);
    return response.data;
};