
import api from "../../../api/axios";
import { ENDPOINTS } from "../../../api/endpoints";

const TOKEN_KEY = "auth_token";

const adminAuthService = {
    //Calls the service, then saves the user in React and local storage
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

        localStorage.setItem(TOKEN_KEY, token);

        return user;
    },

    //Calls Laravel and clears the local session
    async logout() {
        try {
        await api.post(ENDPOINTS.ADMIN.LOGOUT);
        } finally {
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem("admin_user");
        }
    },

    getToken() {
        return localStorage.getItem(TOKEN_KEY);
    },

    isAuthenticated() {
        return Boolean(this.getToken());
    },
};

export default adminAuthService;