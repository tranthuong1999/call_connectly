
import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../stores/auth.store";

export const ProtectedRoute = () => {
    const isAuthenticated = useAuthStore(
        (state) => state.isAuthenticated,
    );

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};
/*
Giải thích
- isAuthenticated: Kiểm tra trạng thái đăng nhập từ Zustand.
- Navigate: Chuyển người dùng về trang Login nếu chưa đăng nhập.
- Outlet: Render route con nếu đã đăng nhập.
- replace: Không giữ lại trang bị chặn trong lịch sử điều hướng
*/ 