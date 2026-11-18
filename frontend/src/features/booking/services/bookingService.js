import api from "../../../api/axios";

export async function createBooking(payload) {
  const response = await api.post("/v1/bookings", payload);
  return response.data;
}