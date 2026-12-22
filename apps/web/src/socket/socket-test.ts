import { io } from "socket.io-client";

const socket = io("http://localhost:4000", {
    autoConnect: false,
    auth: {
        token: "",
    },
});

socket.on("connect", () => {
    console.log("Socket connected:", socket.id);
});

socket.on("user:online", (data) => {
    console.log("User online event:", data);
});

socket.on("user:offline", (data) => {
    console.log("User offline event:", data);
});

socket.on("connect_error", (error) => {
    console.error("Socket connection failed:", error.message);
});

socket.on("disconnect", (reason) => {
    console.log("Socket disconnected:", reason);
});



export const testSocketConnection = (token: string) => {
    socket.auth = { token };
    socket.connect();
};

export const disconnectTestSocket = () => {
    socket.disconnect();
};