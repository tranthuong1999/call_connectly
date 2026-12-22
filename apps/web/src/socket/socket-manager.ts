


import { socket } from "./socket";
import { useSocketStore } from "../stores/socket.store";

export const connectSocket = (accessToken: string): void => {
    if (!accessToken) {
        return;
    }

    const currentToken = (
        socket.auth as { token?: string }
    ).token;

    // Không kết nối lại nếu đang sử dụng đúng token.
    if (
        currentToken === accessToken &&
        (socket.connected || socket.active)
    ) {
        return;
    }

    // Ngắt kết nối cũ nếu token thay đổi.
    if (socket.connected || socket.active) {
        socket.disconnect();
    }

    const {
        setStatus,
        setSocketId,
        setError,
    } = useSocketStore.getState();

    setStatus("connecting");
    setSocketId(null);
    setError(null);

    socket.auth = {
        token: accessToken,
    };

    socket.connect();
};

export const disconnectSocket = (): void => {
    if (socket.connected || socket.active) {
        socket.disconnect();
    }

    useSocketStore.getState().reset();
};

export const getSocket = () => socket;



/*
3. Vai trò từng file
File	                   Trách nhiệm
socket.ts	               Khởi tạo Socket và đăng ký event listeners
socket-manager.ts	       Quản lý connect/disconnect và token
Một lưu ý: socket.active giúp kiểm tra cả trường hợp Socket đang trong quá trình kết nối hoặc tự reconnect.

Giữ nguyên file hiện tại. SocketProvider đã thực hiện đúng nhiệm vụ:
- Theo dõi accessToken.
- Chờ AuthProvider khởi tạo xong.
- Kết nối khi có token.
- Ngắt kết nối khi không còn token.
- Đồng bộ lại khi token thay đổi.
*/

