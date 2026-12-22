User opens Connectly
       │
       ▼
Socket.IO connects
       │
       ▼
Authenticate user
       │
       ▼
Register user connection
       │
       ▼
Set status = online
       │
       ▼
Broadcast user:online

Khi người dùng ngắt kết nối:

Socket disconnects
       │
       ▼
Remove user connection
       │
       ▼
Check remaining connections
       │
       ├── Still has connections
       │       └── Keep online
       │
       └── No connections
               │
               ▼
         Set status = offline
         Update lastSeenAt
               │
               ▼
         Broadcast user:offline

4. Vì sao phải hỗ trợ nhiều thiết bị?
Ví dụ người dùng đăng nhập cùng lúc trên:
- MacBook.
- iPhone.
- iPad.
Do đó, không thể chỉ sử dụng một biến Boolean isOnline theo từng socket.

5. Cách quản lý connection
Trong MVP một Socket.IO server, ta có thể dùng:
Map<string, Set<string>>
Ý nghĩa:
userId
  └── Set<socketId>
        ├── socketId_1
        ├── socketId_2
        └── socketId_3
Ví dụ:
<!-- const userConnections = new Map<string, Set<string>>(); -->
- Một userId có thể sở hữu nhiều socketId.
- Khi socket connect: thêm socketId.
- Khi disconnect: xóa socketId.
- Chỉ chuyển offline khi Set không còn phần tử.
Lưu ý kiến trúc: Map này chỉ hoạt động trong bộ nhớ của một Node.js process. Khi triển khai nhiều Socket.IO server, cần Redis Adapter và một cơ chế presence dùng chung để đồng bộ connection giữa các instance.
6. Phân chia trách nhiệm
| Thành phần           | Trách nhiệm                     |
| -------------------- | ------------------------------- |
| Socket.IO Middleware | Xác thực Access Token           |
| Socket Connection    | Nhận diện kết nối của user      |
| Presence Service     | Quản lý các socket của user     |
| User Model           | Lưu `status`, `lastSeenAt`      |
| Presence Events      | Thông báo trạng thái cho client |

7. Thứ tự triển khai
3.3 User Status
├── 3.3.1 Presence Architecture       ✅
├── 3.3.2 Socket.IO Authentication
├── 3.3.3 Presence Service
├── 3.3.4 Connection / Disconnect
├── 3.3.5 Update MongoDB User Status
├── 3.3.6 Broadcast Presence Events
└── 3.3.7 Test Multi-device Presence

React Client
    │
    │ Socket.IO connect + Access Token
    ▼
Socket.IO Server
    │
    ▼
Authentication Middleware
    │
    ├── Token missing → Reject
    │
    ├── Token invalid → Reject
    │
    └── Token valid
            │
            ▼
       Extract userId
            │
            ▼
       socket.data.user
            │
            ▼
       Connection accepted

3. Nguyên tắc triển khai
- Client gửi Access Token qua Socket.IO auth.
- Server xác thực bằng JWT secret hiện tại.
- Không gửi Refresh Token qua Socket.IO.
- Không lưu Access Token trong URL query string.
- Gắn thông tin user đã xác thực vào socket.data.user.
- Không cho client tự truyền userId để giả mạo danh tính.