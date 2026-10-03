import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

/**
 * Upload a media file.
 */
export async function uploadPackageMedia(file, altText = "", caption = "") {
    const formData = new FormData();

    formData.append("file", file);

    if (altText) {
        formData.append("alt_text", altText);
    }

    if (caption) {
        formData.append("caption", caption);
    }

    const response = await api.post(
        ENDPOINTS.ADMIN.ADMIN_MEDIA,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );

    return response.data;
}

/**
 * Get a single media item.
 */
export async function getPackageMedia(id) {
    const response = await api.get(
        ENDPOINTS.ADMIN.ADMIN_MEDIA_DETAIL(id)
    );

    return response.data;
}

/**
 * Delete a media item.
 */
export async function deletePackageMedia(id) {
    const response = await api.delete(
        ENDPOINTS.ADMIN.ADMIN_MEDIA_DETAIL(id)
    );

    return response.data;
}