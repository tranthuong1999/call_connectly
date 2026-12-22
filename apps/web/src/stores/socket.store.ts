
import { create } from "zustand";

import type { SocketConnectionStatus } from "../types/socket.types";

interface SocketState {
    status: SocketConnectionStatus;
    socketId: string | null;
    error: string | null;

    setStatus: (status: SocketConnectionStatus) => void;
    setSocketId: (socketId: string | null) => void;
    setError: (error: string | null) => void;
    reset: () => void;
}

export const useSocketStore = create<SocketState>((set) => ({
    status: "disconnected",
    socketId: null,
    error: null,

    setStatus: (status) => set({ status }),

    setSocketId: (socketId) => set({ socketId }),

    setError: (error) => set({ error }),

    reset: () =>
        set({
            status: "disconnected",
            socketId: null,
            error: null,
        }),
}));
/*
Vai trò các state
State	          Ý nghĩa
status	          Trạng thái kết nối hiện tại
socketId	      ID của Socket đang kết nối
error	          Lỗi kết nối gần nhất

*/ 