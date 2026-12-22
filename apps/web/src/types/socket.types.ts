export type SocketConnectionStatus =
    | "disconnected"
    | "connecting"
    | "connected"
    | "reconnecting"
    | "error";
/*
4.2.1 – Connection State
Các trạng thái sẽ sử dụng:
State	                         Ý nghĩa
disconnected	                 Chưa kết nối
connecting	                     Đang kết nối lần đầu
connected	                     Đã kết nối
reconnecting	                 Đang thử kết nối lại
error	                         Kết nối thất bại
Lưu ý: reconnecting sẽ được xác định từ các sự kiện retry của Socket.IO Manager, không chỉ dựa vào disconnect.

disconnected
     │
     ▼
 connecting
     │
     ├── Thành công ──> connected
     │
     └── Thất bại ────> error
                           │
                           ▼
                     reconnecting
                           │
                    ┌──────┴──────┐
                    ▼             ▼
                connected      error

*/ 