const userSockets = new Map<string, Set<string>>();

export const addUserSocket = (
    userId: string,
    socketId: string,
): boolean => {
    let sockets = userSockets.get(userId);

    if (!sockets) {
        sockets = new Set<string>();
        userSockets.set(userId, sockets);
    }
    console.log("sockets", sockets)

    const wasOffline = sockets.size === 0;

    sockets.add(socketId);

    return wasOffline;
};

export const removeUserSocket = (
    userId: string,
    socketId: string,
): boolean => {
    const sockets = userSockets.get(userId);

    if (!sockets) {
        return false;
    }

    sockets.delete(socketId);

    if (sockets.size === 0) {
        userSockets.delete(userId);
        return true;
    }

    return false;
};

export const isUserOnline = (userId: string): boolean => {
    return (userSockets.get(userId)?.size ?? 0) > 0;
};

export const getUserSocketCount = (userId: string): number => {
    return userSockets.get(userId)?.size ?? 0;
};