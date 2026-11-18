
import api from "../../../api/axios";

/**
 * Initialize an online payment.
 *
 * gateway: esewa | khalti
 */
export const initiatePayment = async (payload) => {
    try {
        const response = await api.post(
            "/v1/payments/initiate",
            payload
        );

        return response.data;
    } catch (error) {
        console.error(
            "Payment initiation failed:",
            error.response?.data || error.message
        );

        throw error;
    }
};

/**
 * Create a manual payment request.
 *
 * payment_method: bank_transfer | western_union
 */
export const createManualPayment = async (payload) => {
    const response = await api.post("/v1/payments/manual", payload);
    return response.data;
};

/**
 * Submit payment proof for a manual payment.
 *
 * This request uses multipart/form-data because it includes a file.
 */
export const submitManualPaymentProof = async (payload) => {
    const formData = new FormData();

    formData.append("booking_reference", payload.booking_reference);
    formData.append("payment_reference", payload.payment_reference);
    formData.append("proof_file", payload.proof_file);

    if (payload.transfer_reference) {
        formData.append("transfer_reference", payload.transfer_reference);
    }

    if (payload.mtcn) {
        formData.append("mtcn", payload.mtcn);
    }

    if (payload.sender_full_name) {
        formData.append("sender_full_name", payload.sender_full_name);
    }

    if (payload.sender_country) {
        formData.append("sender_country", payload.sender_country);
    }

    const response = await api.post(
        "/v1/payments/manual/proof",
        formData
    );

    return response.data;
};

/**
 * Verify a payment.
 *
 * The development/testing payload lane in your controller should
 * not be exposed as a production customer-facing verification flow.
 */
export const verifyPayment = async (payload) => {
    const response = await api.post("/v1/payments/verify", payload);
    return response.data;
};
