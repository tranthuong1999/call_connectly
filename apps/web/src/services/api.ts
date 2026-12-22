
import axios, {
    type InternalAxiosRequestConfig,
} from "axios";

import { useAuthStore } from "../stores/auth.store";
import { refreshAccessToken } from "./auth-refresh";

interface RetryConfig extends InternalAxiosRequestConfig {
    _retry?: boolean;
}

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: 15000,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

/**
 * Request Interceptor
 * Tự động gắn Access Token vào request.
 */
api.interceptors.request.use(
    (config) => {
        const accessToken = useAuthStore.getState().accessToken;

        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }

        return config;
    },
    (error) => Promise.reject(error),
);

/**
 * Response Interceptor
 * Khi nhận 401, refresh Access Token
 * và gửi lại request ban đầu.
 */
api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config as RetryConfig | undefined;

        if (!originalRequest || error.response?.status !== 401) {
            return Promise.reject(error);
        }

        const requestUrl = originalRequest.url ?? "";

        const excludedUrls = [
            "/auth/refresh",
            "/auth/login",
            "/auth/register",
        ];

        if (
            originalRequest._retry ||
            excludedUrls.some((url) => requestUrl.includes(url))
        ) {
            return Promise.reject(error);
        }

        const accessToken = useAuthStore.getState().accessToken;

        if (!accessToken) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
            // Sử dụng Refresh Manager dùng chung với Socket.
            const newAccessToken = await refreshAccessToken();

            // Gắn Access Token mới vào request cũ.
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

            // Retry request ban đầu.
            return api(originalRequest);
        } catch (refreshError) {
            useAuthStore.getState().clearAuth();

            return Promise.reject(refreshError);
        }
    },
);

/*
1. Khi Access Token còn hạn: Axios tự gắn token hiện tại vào Header của mỗi request.
2. Khi Access Token hết hạn: Backend trả 401, Axios gọi /auth/refresh để lấy token mới.
3. Nếu nhiều request cùng nhận 401: Chỉ một request Refresh được tạo, các request còn lại chờ chung kết quả.
4. Sau khi Refresh thành công: Zustand lưu Access Token mới, các request được retry với token mới.
5. Những request tiếp theo: Tự động lấy token mới từ Zustand và gắn vào Header.
*/ 