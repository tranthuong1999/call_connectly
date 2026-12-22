Frontend
   |
   | POST /api/auth/login
   | { identifier, password }
   |
   v
Auth Router
   |
   v
Login Controller
   |
   | 1. loginSchema.safeParse()
   |
   v
Login Service
   |
   | 2. Tìm User bằng email hoặc username
   | 3. Lấy passwordHash
   | 4. bcrypt.compare()
   |
   v
Password hợp lệ?
   |
   ├── NO
   |    |
   |    └── Response 401
   |
   └── YES
        |
        | 5. Tạo Access Token
        | 6. Tạo Refresh Token
        | 7. Hash Refresh Token
        |
        v
     Session Model
        |
        | 8. Lưu Session
        |
        v
     MongoDB – sessions
        |
        v
     Login Controller
        |
        | 9. Set Refresh Token Cookie
        | 10. Trả Access Token + User
        |
        v
     Response 200
Sau khi đăng nhập, chúng ta có hai loại Token:
Access Token
15 phút
- Trả về trong JSON.
- Frontend sử dụng để gọi API cần xác thực.
- Gửi qua Header Authorization: Bearer ....

Refresh Token
7 ngày
- Được lưu trong HttpOnly Cookie.
- Frontend JavaScript không đọc trực tiếp được.
- Backend sử dụng để cấp Access Token mới.
- MongoDB chỉ lưu SHA-256 hash.