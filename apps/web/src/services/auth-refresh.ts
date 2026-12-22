
import { api } from "./api";
import { useAuthStore } from "../stores/auth.store";

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

interface RefreshResponse {
    accessToken: string;
}

let refreshPromise: Promise<string> | null = null;

export const refreshAccessToken = (): Promise<string> => {
    if (!refreshPromise) {
        refreshPromise = api
            .post<ApiResponse<RefreshResponse>>("/auth/refresh")
            .then((response) => {
                const newAccessToken = response.data.data.accessToken;

                useAuthStore.getState().setAccessToken(newAccessToken);

                return newAccessToken;
            })
            .finally(() => {
                refreshPromise = null;
            });
    }

    return refreshPromise;
};
/*
auth-refresh.ts
       │
       ├── Nhận yêu cầu refresh từ Axios
       │
       ├── Nhận yêu cầu refresh từ Socket
       │
       └── Chỉ tạo một Refresh Promise
                    │
                    ▼
              POST /auth/refresh
                    │
                    ▼
             Cập nhật Zustand
                    │
                    ▼
             Trả Access Token mới
*/ 