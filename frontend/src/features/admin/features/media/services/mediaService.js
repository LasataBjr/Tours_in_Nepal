import axios from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints"; 

export const mediaService = {
    // Get all media library assets
    getAll(params) {
        return axios.get(ENDPOINTS.ADMIN.ADMIN_MEDIA, { params });
    },

    // Upload new media file(s)
    upload(formData) {
        return axios.post(ENDPOINTS.ADMIN.ADMIN_MEDIA, formData);
        // NOTE: Let Axios set Content-Type automatically for FormData
    },

    // Get single media asset detail
    getById(id) {
        return axios.get(ENDPOINTS.ADMIN.ADMIN_MEDIA_DETAIL(id));
    },

    // Delete media asset from server & database
    delete(id) {
        return axios.delete(ENDPOINTS.ADMIN.ADMIN_MEDIA_DETAIL(id));
    },

    // Attach media to model (Package, Destination, Post)
    attach(payload) {
        return axios.post(ENDPOINTS.ADMIN.ADMIN_MEDIA_ATTACHMENTS, payload);
    },

    // Detach media asset
    detach(attachmentId) {
        return axios.delete(ENDPOINTS.ADMIN.ADMIN_MEDIA_ATTACHMENT_DETAIL(attachmentId));
    },
};