import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

// Get offers already assigned to a package
export async function getPackageOffers(packageId) {
    const response = await api.get(
        ENDPOINTS.ADMIN.PACKAGE_OFFERS.INDEX(packageId)
    );

    return response.data;
}

// Replace the package's selected offers
export async function syncPackageOffers(packageId, offerIds) {
    const response = await api.post(
        ENDPOINTS.ADMIN.PACKAGE_OFFERS.SYNC(packageId),
        {
            offer_ids: offerIds,
        }
    );

    return response.data;
}

// Remove one offer from a package
export async function removePackageOffer(packageId, offerId) {
    const response = await api.delete(
        ENDPOINTS.ADMIN.PACKAGE_OFFERS.DELETE(
            packageId,
            offerId
        )
    );

    return response.data;
}