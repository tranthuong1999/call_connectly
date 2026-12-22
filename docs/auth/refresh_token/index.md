Frontend
   |
   | Phát hiện Access Token hết hạn
   |
   v
POST /api/auth/refresh
   |
   | Cookie tự động gửi kèm
   |
   v
Refresh Token Controller
   |
   | 1. Lấy refreshToken từ Cookie
   | 2. Hash Refresh Token
   |
   v
MongoDB – sessions
   |
   | 3. Tìm Session theo refreshTokenHash
   | 4. Kiểm tra revokedAt = null
   | 5. Kiểm tra expiresAt > hiện tại
   |
   v
Session hợp lệ?
   |
   ├── NO
   |    |
   |    └── Response 401
   |
   └── YES
        |
        | 6. Tìm User
        | 7. Tạo Access Token mới
        | 8. Tạo Refresh Token mới
        | 9. Hash Refresh Token mới
        |
        v
     Cập nhật Session
        |
        | Thay refreshTokenHash
        | Gia hạn expiresAt
        |
        v
     MongoDB – sessions
        |
        v
     Set Cookie mới
        |
        v
     Response 200
        |
        └── Access Token mới
Đây chính là Refresh Token Rotation.

| Kiến thức              | Vai trò                                                      |
| ---------------------- | ------------------------------------------------------------ |
| Zod                    | Validate dữ liệu đầu vào                                     |
| bcrypt                 | Hash và kiểm tra mật khẩu                                    |
| JWT                    | Tạo và xác minh Access Token                                 |
| Node Crypto            | Hash Refresh Token                                           |
| HttpOnly Cookie        | Bảo vệ Refresh Token khỏi truy cập trực tiếp bằng JavaScript |
| Express Middleware     | Bảo vệ API                                                   |
| Mongoose               | Quản lý User và Session                                      |
| Refresh Token Rotation | Thay Refresh Token sau mỗi lần refresh                       |
| CORS Credentials       | Cho phép frontend gửi Cookie                                 |
| MongoDB TTL Index      | Tự động dọn Session hết hạn                                  |
