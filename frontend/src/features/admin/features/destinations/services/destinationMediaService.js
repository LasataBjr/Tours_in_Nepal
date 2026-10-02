import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

export async function getMedia() {
  const response = await api.get(
    ENDPOINTS.ADMIN.ADMIN_MEDIA
  );

  return response.data;
}

export async function uploadMedia(file) {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.post(
    ENDPOINTS.ADMIN.ADMIN_MEDIA,
    formData
  );

  return response.data;
}