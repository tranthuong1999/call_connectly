import type { Server } from "socket.io";

import { getUserRoom } from "./socket-rooms.js";

export const emitToUser = <T>(
    io: Server,
    userId: string,
    event: string,
    data: T,
): void => {
    io.to(getUserRoom(userId)).emit(event, data);
};
/*
5. Kiến thức cần nắm

emitToUser(io, receiverId, "call:incoming", {
    callId: "call-123",
    callerId: "user-A",
});

Method	                                     Phạm vi gửi sự kiện
socket.emit()	                             Socket hiện tại
socket.broadcast.emit()	                     Tất cả trừ Socket hiện tại
io.emit()	                                 Tất cả Socket
io.to(room).emit()	                         Tất cả Socket trong Room
socket.to(room).emit()	                     Room, trừ Socket hiện tại
emitToUser()	                             Tất cả Socket của một user

Lưu ý: emitToUser() là helper do chúng ta tự xây dựng, không phải method có sẵn của Socket.IO. 
Helper hiện tại chưa đảm bảo người nhận online hoặc đã nhận được sự kiện; phần đó sẽ xử lý khi triển khai Call Lifecycle.
*/ 