import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

// Fetch active custom-field definitions for destinations
export async function getDestinationCustomFieldDefinitions() {
    const response = await api.get(
        ENDPOINTS.ADMIN.CUSTOM_FIELDS.INDEX,
        {
            params: {
                entity_type: "destination",
                is_active: true,
            },
        }
    );

    return response.data;
}

// Create a new custom-field definition
export async function createDestinationCustomField(data) {
    const response = await api.post(
        ENDPOINTS.ADMIN.CUSTOM_FIELDS.STORE,
        data
    );

    return response.data;
}

// Save custom-field values for a destination
export async function syncDestinationCustomFieldValues(
    destinationId,
    fields
) {
    const response = await api.post(
        ENDPOINTS.ADMIN.CUSTOM_FIELDS.SYNC_VALUES,
        {
            entity_type: "destination",
            entity_id: destinationId,
            fields,
        }
    );

    return response.data;
}
