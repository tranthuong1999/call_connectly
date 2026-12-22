import { create } from "zustand";

import type { AuthUser } from "../types/auth.types";

interface AuthState {
    accessToken: string | null;
    user: AuthUser | null;
    isAuthenticated: boolean;
    isInitializing: boolean;

    setAccessToken: (token: string) => void;
    setUser: (user: AuthUser) => void;
    setAuth: (accessToken: string, user: AuthUser) => void;
    clearAuth: () => void;
    setInitialized: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    accessToken: null,
    user: null,
    isAuthenticated: false,
    isInitializing: true,

    setAccessToken: (token) =>
        set({ accessToken: token }),

    setUser: (user) =>
        set({
            user,
            isAuthenticated: true,
        }),

    setAuth: (accessToken, user) =>
        set({
            accessToken,
            user,
            isAuthenticated: true,
        }),

    clearAuth: () =>
        set({
            accessToken: null,
            user: null,
            isAuthenticated: false,
        }),

    setInitialized: () =>
        set({ isInitializing: false }),
}));

/*
Bước 1. Bổ sung trạng thái khởi tạo vào Zustand
Hiện tại Store của bạn chưa có trạng thái phân biệt giữa:
- Ứng dụng chưa kiểm tra phiên đăng nhập.
- Đang kiểm tra phiên đăng nhập.
- Đã kiểm tra xong.

State	                                                         Ý nghĩa
accessToken	                                                 Access Token hiện tại
user	                                                     Thông tin người dùng
isAuthenticated	                                             Trạng thái đăng nhập
isInitializing	                                             Đang kiểm tra và khôi phục phiên
Mặc định isInitializing: true vì khi ứng dụng vừa mở, chúng ta chưa biết Refresh Token còn hợp lệ hay không.
Lưu ý: Không sử dụng Zustand Persist để lưu Access Token. Token vẫn chỉ nằm trong bộ nhớ.
*/ 