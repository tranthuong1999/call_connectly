Frontend
   |
   | POST /api/auth/register
   | { username, email, password, displayName }
   |
   v
Auth Router
   |
   v
Register Controller
   |
   | 1. registerSchema.safeParse()
   | 2. Validate dữ liệu
   |
   v
Register Service
   |
   | 3. Chuẩn hóa email, username
   | 4. Kiểm tra tài khoản đã tồn tại
   | 5. bcrypt.hash(password, 12)
   | 6. Tạo User
   |
   v
MongoDB – users
   |
   | Lưu thông tin tài khoản
   |
   v
Response 201
   |
   └── User information