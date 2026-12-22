import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { refresh, getMe } from "../services/auth.service";
import { useAuthStore } from "../stores/auth.store";
import { queryKeys } from "../lib/query-keys";

interface AuthProviderProps {
    children: React.ReactNode;
}

// Dùng chung Promise giữa các lần chạy Effect.
let initializationPromise: Promise<void> | null = null;

const initializeAuth = async (
    queryClient: ReturnType<typeof useQueryClient>,
): Promise<void> => {
    try {
        // 1. Khôi phục Access Token.
        const { accessToken } = await refresh();

        useAuthStore.getState().setAccessToken(accessToken);

        // 2. Lấy thông tin User.
        const user = await getMe();

        // 3. Cập nhật Zustand.
        useAuthStore.getState().setUser(user);

        // 4. Cập nhật TanStack Query Cache.
        queryClient.setQueryData(queryKeys.auth.me, user);
    } catch {
        // Không có phiên hợp lệ hoặc khôi phục thất bại.
        useAuthStore.getState().clearAuth();

        queryClient.removeQueries({
            queryKey: queryKeys.auth.me,
        });
    } finally {
        useAuthStore.getState().setInitialized();
    }
};

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const queryClient = useQueryClient();
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        let isMounted = true;

        if (!initializationPromise) {
            initializationPromise = initializeAuth(queryClient).finally(() => {
                initializationPromise = null;
            });
        }

        void initializationPromise.then(() => {
            if (isMounted) {
                setIsReady(true);
            }
        });

        return () => {
            isMounted = false;
        };
    }, [queryClient]);

    if (!isReady) {
        return null;
    }

    return <>{children}</>;
};