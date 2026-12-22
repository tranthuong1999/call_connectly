4.3 – Socket Authentication & Token Refresh.
Mục tiêu:
- Socket sử dụng Access Token mới sau khi refresh.
- Tránh Socket bị ngắt kết nối khi Access Token hết hạn.
- Xử lý trường hợp Socket nhận lỗi Unauthorized.
- Đảm bảo Socket reconnect với token mới.

Socket reconnect
      │
      ▼
Backend xác thực Access Token
      │
      ├── Hợp lệ ──► Connected
      │
      └── Unauthorized
                │
                ▼
          Refresh Access Token
                │
          ┌─────┴─────┐
          │           │
       Thành công   Thất bại
          │           │
          ▼           ▼
      Cập nhật     Clear Auth
      Zustand          │
          │            ▼
          ▼         Logout
      Socket kết nối
      bằng token mới

Tiếp theo là 4.3.3 – Socket Unauthorized Handler.

Mục tiêu:
- Phát hiện Socket bị Backend từ chối vì Unauthorized.
- Gọi refreshAccessToken() dùng chung với Axios.
- Cập nhật socket.auth.token.
- Kết nối lại Socket bằng Access Token mới.
- Nếu refresh thất bại, thực hiện logout phía client.