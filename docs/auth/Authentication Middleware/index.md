Frontend
   |
   | GET /api/users/me
   | Authorization: Bearer ACCESS_TOKEN
   |
   v
User Router
   |
   v
Authenticate Middleware
   |
   | 1. Lấy Authorization Header
   | 2. Kiểm tra Bearer Token
   | 3. verifyAccessToken()
   |
   v
Token hợp lệ?
   |
   ├── NO
   |    |
   |    └── Response 401
   |
   └── YES
        |
        | 4. Lấy userId từ payload.sub
        | 5. Tìm User trong MongoDB
        |
        v
     User tồn tại?
        |
        ├── NO → Response 401
        |
        └── YES
             |
             | 6. Gán user vào res.locals.user
             |
             v
          Get Me Controller
             |
             | 7. Lấy thông tin User
             |
             v
          Response 200