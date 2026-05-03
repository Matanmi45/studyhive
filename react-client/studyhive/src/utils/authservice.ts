import apiClient from "../api";

export const authService = {
    login: async (data: {email: string, password: string}) => {
        const response = await apiClient.post("/auth/signin", data);
        return response.data;
    },

    register: async (data: {username: string, email: string, password: string}) => {
        const response = await apiClient.post("/auth/signup", data);
        return response.data;
    },

    verifyEmail: async (data: {otp: string}) => {
        const response = await apiClient.post("/auth/verify-email", data);
        return response.data;
    },

    forgotPassword: async (data: {email: string}) => {
        const response = await apiClient.post("/auth/forget-password", data);
        return response.data;
    },

    resetPassword: async (data: {otp: string, newPassword: string}) => {
        const response = await apiClient.post("/auth/reset-password", data);
        return response.data;
    },

    resendEmailVerification: async (data: {id: string}) => {
        const response = await apiClient.post("/auth/resend-emailverification", data);
        return response.data;
    },

    me: async () => {
        const response = await apiClient.get("/auth/me");
        return response.data;
    },
    
    logout: async () => {
        await apiClient.post("/auth/signout");
    }
}