import { api } from "./api";

import type {
    ApiResponse,
    AuthResponse,
    AuthUser,
    LoginPayload,
    RegisterPayload,
} from "../types/auth.types";

// Register
export const register = async (
    payload: RegisterPayload,
): Promise<AuthUser> => {
    const response = await api.post<ApiResponse<AuthUser>>(
        "/auth/register",
        payload,
    );

    return response.data.data;
};

// Login
export const login = async (
    payload: LoginPayload,
): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>(
        "/auth/login",
        payload,
    );

    return response.data.data;
};

// Refresh Access Token
export const refresh = async (): Promise<{ accessToken: string }> => {
    const response = await api.post<
        ApiResponse<{ accessToken: string }>
    >("/auth/refresh");

    return response.data.data;
};

// Logout
export const logout = async (): Promise<void> => {
    await api.post("/auth/logout");
};

// Get Current User
export const getMe = async (): Promise<AuthUser> => {
    const response = await api.get<ApiResponse<AuthUser>>("/users/me");

    return response.data.data;
};

/*
Một điểm quan trọng: refresh() và logout() không cần truyền Refresh Token trong body. Axios tự gửi Cookie nhờ withCredentials: true.
*/

