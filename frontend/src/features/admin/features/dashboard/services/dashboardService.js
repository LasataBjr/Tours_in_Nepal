import api from "../../../../../api/axios";
import { ENDPOINTS } from "../../../../../api/endpoints";

export const dashboardService = {
  async getDashboard() {
    try {
      const response = await api.get(ENDPOINTS.ADMIN.DASHBOARD);
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || {
          message: "Failed to load dashboard statistics.",
        }
      );
    }
  },
};