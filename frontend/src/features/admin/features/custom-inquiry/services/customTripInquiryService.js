import api from '../../../../../api/axios';
import { ENDPOINTS } from '../../../../../api/endpoints';

export const getAdminInquiries = async (params = {}) => {
  const response = await api.get(ENDPOINTS.ADMIN.CUSTOM_INQUIRIES, { params });
  return response.data;
};

export const getAdminInquiryById = async (id) => {
  const response = await api.get(ENDPOINTS.ADMIN.CUSTOM_INQUIRY_DETAIL(id));
  return response.data;
};

export const updateAdminInquiry = async (id, data) => {
  const response = await api.patch(ENDPOINTS.ADMIN.CUSTOM_INQUIRY_DETAIL(id), data);
  return response.data;
};