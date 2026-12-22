import { api } from "./api";

import type { ApiResponse } from "../types/auth.types";
import type {
    UpdateProfilePayload,
    UserProfile,
} from "../types/user.types";

export const getUserProfile = async (): Promise<UserProfile> => {
    const response = await api.get<ApiResponse<UserProfile>>("/users/me");

    return response.data.data;
};

export const updateUserProfile = async (
    payload: UpdateProfilePayload,
): Promise<UserProfile> => {
    const response = await api.patch<ApiResponse<UserProfile>>(
        "/users/me",
        payload,
    );

    return response.data.data;
};