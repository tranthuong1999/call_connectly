export interface AuthUser {
    id: string;
    username: string;
    email: string;
    displayName: string;
    avatar: string | null;
    status: "online" | "offline";
}

export interface AuthResponse {
    accessToken: string;
    user: AuthUser;
}

export interface RegisterPayload {
    username: string;
    email: string;
    password: string;
    displayName: string;
}

export interface LoginPayload {
    identifier: string;
    password: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}