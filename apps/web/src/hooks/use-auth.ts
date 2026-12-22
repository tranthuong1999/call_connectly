import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
    getMe,
    login,
    logout,
    register,
} from "../services/auth.service";

import type {
    LoginPayload,
    RegisterPayload,
} from "../types/auth.types";

import { useAuthStore } from "../stores/auth.store";
import { queryKeys } from "../lib/query-keys";

export const useRegisterMutation = () => {
    return useMutation({
        mutationFn: (payload: RegisterPayload) => register(payload),
    });
};

export const useLoginMutation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: LoginPayload) => login(payload),

        onSuccess: (data) => {
            // Lưu Access Token và thông tin user vào Zustand
            useAuthStore.getState().setAuth(data.accessToken, data.user);

            // Đồng bộ dữ liệu user vào TanStack Query Cache
            queryClient.setQueryData(queryKeys.auth.me, data.user);
        },
    });
};

export const useLogoutMutation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => logout(),

        onSettled: () => {
            // Dù API logout thành công hay thất bại,
            // phía client vẫn xóa trạng thái đăng nhập.
            useAuthStore.getState().clearAuth();

            queryClient.removeQueries({
                queryKey: queryKeys.auth.me,
            });
        },
    });
};

export const useMeQuery = () => {
    const accessToken = useAuthStore((state) => state.accessToken);

    return useQuery({
        queryKey: queryKeys.auth.me,
        queryFn: getMe,
        enabled: Boolean(accessToken),
        retry: false,
    });
};
/*
Lưu ý: useMeQuery hiện chỉ chạy khi Zustand có Access Token. 
Việc khôi phục phiên đăng nhập sau khi reload trang sẽ được xử lý ở bước khởi tạo Authentication sau này.
3. Hiểu vai trò từng hook
Hook	                                          Nhiệm vụ
useRegisterMutation	                              Gọi API đăng ký
useLoginMutation	                              Gọi API đăng nhập, lưu Access Token và user
useLogoutMutation	                              Gọi API đăng xuất, xóa trạng thái phía client
useMeQuery	                                      Lấy thông tin user hiện tại

*/ 