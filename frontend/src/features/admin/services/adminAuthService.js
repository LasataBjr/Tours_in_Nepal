import api from "../../../api/axios";
import { ENDPOINTS } from "../../../api/endpoints";

const TOKEN_KEY = "auth_token";
const USER_KEY = "admin_user";

const adminAuthService = {
    // Calls the service, then saves the token in session storage
    async login(credentials) {
        const response = await api.post(
            ENDPOINTS.ADMIN.LOGIN,
            credentials
        );

        const { token, user } = response.data.data;

        if (!token || !user) {
            throw new Error("Invalid login response from server.");
        }

        if (user.status !== "active") {
            throw new Error("This account is not active.");
        }

        // Use sessionStorage instead of localStorage
        sessionStorage.setItem(TOKEN_KEY, token);
        sessionStorage.setItem(USER_KEY, JSON.stringify(user));

        return user;
    },

    // Calls Laravel and clears the session storage
    async logout() {
        try {
            await api.post(ENDPOINTS.ADMIN.LOGOUT);
        } finally {
            sessionStorage.removeItem(TOKEN_KEY);
            sessionStorage.removeItem(USER_KEY);
        }
    },

    getToken() {
        return sessionStorage.getItem(TOKEN_KEY);
    },

    isAuthenticated() {
        return Boolean(this.getToken());
    },
};

export default adminAuthService;