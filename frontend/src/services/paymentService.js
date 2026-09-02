import api from "../lib/axios";

export async function initiatePayment({
    bookingReference,
    gateway,
    successUrl,
    cancelUrl,
}) {
    const response = await api.post("/v1/payments/initiate", {
        booking_reference: bookingReference,
        gateway,
        success_url: successUrl,
        cancel_url: cancelUrl,
    });

    return response.data;
}