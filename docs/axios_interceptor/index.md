Frontend gửi API Request
        |
        v
Request Interceptor
        |
        v
Gắn Access Token vào Authorization
        |
        v
Backend kiểm tra Token
        |
        +---- 200 ----> Trả dữ liệu
        |
        +---- 401 ----> Response Interceptor
                            |
                            v
                      POST /auth/refresh
                            |
                            v
                    Nhận Access Token mới
                            |
                            v
                    Cập nhật Zustand
                            |
                            v
                    Retry request ban đầu

Lưu ý quan trọng: Nhiều request có thể cùng nhận 401 tại một thời điểm. Ta cần cơ chế refreshPromise để chỉ gọi Refresh API một lần, các request còn lại chờ kết quả đó.

API A ---- 401 ----+
API B ---- 401 ----+----> Một lần gọi /auth/refresh
API C ---- 401 ----+              |
                                  v
                          Access Token mới
                                  |
                    +-------------+-------------+
                    |             |             |
                    v             v             v
                  Retry A       Retry B       Retry C
Đây là cơ chế tránh gọi Refresh API đồng thời từ nhiều request.

1. Khi Access Token còn hạn: Axios tự gắn token hiện tại vào Header của mỗi request.
2. Khi Access Token hết hạn: Backend trả 401, Axios gọi /auth/refresh để lấy token mới.
3. Nếu nhiều request cùng nhận 401: Chỉ một request Refresh được tạo, các request còn lại chờ chung kết quả.
4. Sau khi Refresh thành công: Zustand lưu Access Token mới, các request được retry với token mới.
5. Những request tiếp theo: Tự động lấy token mới từ Zustand và gắn vào Header.