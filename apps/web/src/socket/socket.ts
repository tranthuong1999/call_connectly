import { io } from "socket.io-client";
import { useSocketStore } from "../stores/socket.store";
import { useAuthStore } from "../stores/auth.store";
import { refreshAccessToken } from "../services/auth-refresh";

const API_URL =
    import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

const SOCKET_URL = API_URL.replace(/\/api\/?$/, "");

export const socket = io(SOCKET_URL, {
    autoConnect: false,
    withCredentials: true,
    auth: {
        token: "",
    },

    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    randomizationFactor: 0.5,
});

// Tránh nhiều lần xử lý Unauthorized đồng thời.
let socketAuthRefreshPromise: Promise<void> | null = null;

/**
 * Xử lý khi Socket nhận Unauthorized.
 */
const handleUnauthorized = (): void => {
    if (socketAuthRefreshPromise) {
        return;
    }

    // Dừng reconnect bằng Access Token cũ.
    socket.disconnect();

    const { setStatus, setSocketId, setError } =
        useSocketStore.getState();

    setStatus("connecting");
    setSocketId(null);
    setError(null);

    socketAuthRefreshPromise = refreshAccessToken()
        .then(() => {
            console.log("Socket access token refreshed successfully");
        })
        .catch((error: unknown) => {
            console.error("Socket authentication refresh failed:", error);

            // Refresh thất bại: xóa trạng thái đăng nhập.
            useAuthStore.getState().clearAuth();

            socket.disconnect();

            const {
                setStatus,
                setSocketId,
                setError,
            } = useSocketStore.getState();

            setStatus("error");
            setSocketId(null);
            setError("Socket authentication failed");
        })
        .finally(() => {
            socketAuthRefreshPromise = null;
        });
};

/**
 * Socket connected.
 */
socket.on("connect", () => {
    const { setStatus, setSocketId, setError } =
        useSocketStore.getState();

    setStatus("connected");
    setSocketId(socket.id ?? null);
    setError(null);

    console.log("Socket connected:", socket.id);
});

/**
 * Socket disconnected.
 */
socket.on("disconnect", (reason) => {
    const { setStatus, setSocketId } =
        useSocketStore.getState();

    setSocketId(null);

    if (socket.active) {
        setStatus("reconnecting");
    } else {
        setStatus("disconnected");
    }

    console.log("Socket disconnected:", reason);
});

/**
 * Connection error.
 */
socket.on("connect_error", (error) => {
    console.error("Socket connection failed:", error.message);

    if (error.message === "Unauthorized") {
        handleUnauthorized();
        return;
    }

    const { setStatus, setError } =
        useSocketStore.getState();

    setError(error.message);

    setStatus(
        socket.active ? "reconnecting" : "error",
    );
});

/**
 * Reconnection attempt.
 */
socket.io.on("reconnect_attempt", (attempt) => {
    const { setStatus, setError } =
        useSocketStore.getState();

    setStatus("reconnecting");
    setError(null);

    console.log("Socket reconnect attempt:", attempt);
});

/**
 * Reconnection successful.
 */
socket.io.on("reconnect", (attempt) => {
    console.log("Socket reconnected after attempts:", attempt);
});

/**
 * Reconnection failed.
 */
socket.io.on("reconnect_failed", () => {
    const { setStatus, setError } =
        useSocketStore.getState();

    setStatus("error");
    setError("Unable to reconnect to server");

    console.error("Socket reconnection failed");
});

/**
 * Presence events.
 */
socket.on("user:online", (data) => {
    console.log("User online event:", data);
});

socket.on("user:offline", (data) => {
    console.log("User offline event:", data);
});

socket.on("test:user-room", (data) => {
    console.log("[User Room Test]", data);
});

/*
2. Giải thích luồng hoạt động
Socket.IO Event	                        Zustand Status
Bắt đầu kết nối	                        connecting (sẽ thiết lập ở bước tiếp theo)
connect	                                connected
disconnect                              do mất mạng	reconnecting
disconnect                              chủ động	disconnected
connect_error	                        reconnecting hoặc error
reconnect_attempt	                    reconnecting
reconnect_failed	                    error
Lưu ý: socket.active giúp phân biệt Socket còn tự động thử kết nối lại hay đã dừng reconnect.
*/

/*
Option	              Giá trị	  Vai trò
reconnection	       true	      Bật tự động reconnect
reconnectionAttempts	5	      Thử tối đa 5 lần
reconnectionDelay	   1000	      Chờ ban đầu 1 giây
reconnectionDelayMax	5000	  Chờ tối đa 5 giây
randomizationFactor	    0.5	      Tạo độ trễ ngẫu nhiên, tránh nhiều client reconnect cùng lúc

Socket connect_error
        │
        ▼
  Unauthorized?
        │
        ▼
  socket.disconnect()
        │
        ▼
  refreshAccessToken()
        │
   ┌────┴─────┐
   │          │
Success      Failed
   │          │
   ▼          ▼
Update       clearAuth()
socket.auth      │
   │             ▼
   ▼          Logout
socket.connect()
   │
   ▼
Connected

*/

/*
4.6.1 – Event Naming Convention
Thống nhất quy tắc đặt tên:

<domain>:<action>
Event	                    Hướng truyền	.                                      Ý nghĩa
user:online	                Server → Client	                                       User online
user:offline	            Server → Client	                                       User offline
call:request	            Client → Server	                                       Yêu cầu gọi
call:incoming	            Server → Client	                                       Cuộc gọi đến
call:accept	                Client → Server	                                       Chấp nhận cuộc gọi
call:reject	                Client → Server	                                       Từ chối cuộc gọi
call:offer	                Hai chiều	                                           WebRTC Offer
call:answer	                Hai chiều	                                           WebRTC Answer
call:ice-candidate	        Hai chiều	                                           Trao đổi ICE Candidate
call:end	                Client → Server	                                       Yêu cầu kết thúc
call:ended	                Server → Client	                                       Thông báo đã kết thúc

Client và Server có thể dùng chung:
- Tên Socket Event.
- TypeScript Interface.
- Payload Schema.
- Kiểu dữ liệu Acknowledgement.
Nhờ đó tránh việc định nghĩa trùng lặp hoặc sai lệch giữa Frontend và Backend.
*/ 