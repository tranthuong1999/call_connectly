
import { Server } from "socket.io";
import type { Server as HttpServer } from "node:http";

import { env } from "../config/env.js";
import { verifyAccessToken } from "../utils/jwt.js";
import { UserModel } from "../models/user.model.js";

import { getUserRoom } from "./socket-rooms.js";
import { emitToUser } from "./socket-emitter.js";
import {
    addUserSocket,
    removeUserSocket,
} from "../services/presence.service.js";

export const initializeSocket = (httpServer: HttpServer) => {
    const io = new Server(httpServer, {
        cors: {
            origin: env.CLIENT_URL,
            credentials: true,
        },
    });

    // Socket authentication
    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth?.token;

            if (typeof token !== "string" || !token) {
                return next(new Error("Unauthorized"));
            }

            const payload = verifyAccessToken(token);

            socket.data.user = {
                id: payload.sub,
            };

            next();
        } catch {
            next(new Error("Unauthorized"));
        }
    });

    // Socket connection
    io.on("connection", (socket) => {
        const userId = socket.data.user.id;

        // Join User Room
        const userRoom = getUserRoom(userId);

        socket.join(userRoom);
        emitToUser(io, userId, "test:user-room", {
            userId,
            socketId: socket.id,
            message: "User room is working",
        });

        console.log(`Joined room: ${userRoom}`);
        console.log("Socket rooms:", [...socket.rooms]);

        // Presence management
        const becameOnline = addUserSocket(userId, socket.id);

        console.log(`Socket connected: ${socket.id}`);
        console.log(`Authenticated user: ${userId}`);

        // User chuyển từ offline sang online
        if (becameOnline) {
            void UserModel.updateOne(
                { _id: userId },
                {
                    $set: {
                        status: "online",
                    },
                },
            )
                .then(() => {
                    io.emit("user:online", {
                        userId,
                    });

                    console.log(`User online: ${userId}`);
                })
                .catch((error) => {
                    console.error(
                        "Failed to update user online status:",
                        error,
                    );
                });
        }

        // Socket disconnect
        socket.on("disconnect", (reason) => {
            const becameOffline = removeUserSocket(userId, socket.id);

            console.log(`Socket disconnected: ${socket.id}`);
            console.log(`Reason: ${reason}`);

            // Chỉ xử lý khi socket cuối cùng ngắt kết nối
            if (becameOffline) {
                const lastSeenAt = new Date();

                void UserModel.updateOne(
                    { _id: userId },
                    {
                        $set: {
                            status: "offline",
                            lastSeenAt,
                        },
                    },
                )
                    .then(() => {
                        io.emit("user:offline", {
                            userId,
                            lastSeenAt,
                        });

                        console.log(`User offline: ${userId}`);
                    })
                    .catch((error) => {
                        console.error(
                            "Failed to update user offline status:",
                            error,
                        );
                    });
            }
        });
    });

    return io;
};
