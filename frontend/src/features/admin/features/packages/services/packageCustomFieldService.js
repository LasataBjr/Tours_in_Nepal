import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

export async function getPackageCustomFields() {
    const response = await api.get(
        ENDPOINTS.ADMIN.CUSTOM_FIELDS.INDEX,
        {
            params: {
                entity_type: "package",
                is_active: true,
            },
        }
    );

    return response.data;
}

export async function createPackageCustomField(data) {
    const response = await api.post(
        ENDPOINTS.ADMIN.CUSTOM_FIELDS.STORE,
        {
            ...data,
            entity_type: "package",
        }
    );

    return response.data;
}

export async function syncPackageCustomFields(
    packageId,
    fields
) {
    const response = await api.post(
        ENDPOINTS.ADMIN.CUSTOM_FIELDS.SYNC_VALUES,
        {
            entity_type: "package",
            entity_id: packageId,
            fields,
        }
    );

    return response.data;
}