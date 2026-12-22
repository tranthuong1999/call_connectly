
import { useEffect } from "react";

import { useAuthStore } from "../stores/auth.store";
import {
    connectSocket,
    disconnectSocket,
} from "../socket/socket-manager";

interface SocketProviderProps {
    children: React.ReactNode;
}

export const SocketProvider = ({
    children,
}: SocketProviderProps) => {
    const accessToken = useAuthStore((state) => state.accessToken);
    const isInitializing = useAuthStore((state) => state.isInitializing);

    useEffect(() => {
        if (isInitializing) {
            return;
        }

        if (!accessToken) {
            disconnectSocket();
            return;
        }

        connectSocket(accessToken);

        return () => {
            disconnectSocket();
        };
    }, [accessToken, isInitializing]);

    return <>{children}</>;
};
