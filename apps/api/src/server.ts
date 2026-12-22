import { createServer } from "node:http";

import app from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase } from "./config/database.js";
import { initializeSocket } from "./socket/socket.js";

const server = createServer(app);

const io = initializeSocket(server);

const startServer = async (): Promise<void> => {
    try {
        await connectDatabase();

        server.listen(env.PORT, () => {
            console.log(`Server is running on port ${env.PORT}`);
            console.log("Socket.IO is initialized");
        });
    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();

export { io };