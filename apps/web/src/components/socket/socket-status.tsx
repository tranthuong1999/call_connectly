
import { useSocketStore } from "../../stores/socket.store";

const statusConfig = {
    disconnected: {
        label: "Disconnected",
        color: "#6b7280",
    },
    connecting: {
        label: "Connecting...",
        color: "#eab308",
    },
    connected: {
        label: "Connected",
        color: "#22c55e",
    },
    reconnecting: {
        label: "Reconnecting...",
        color: "#eab308",
    },
    error: {
        label: "Connection failed",
        color: "#ef4444",
    },
};

export const SocketStatus = () => {
    const status = useSocketStore((state) => state.status);
    const error = useSocketStore((state) => state.error);

    const currentStatus = statusConfig[status];

    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "16px",
            }}
            title={error ?? currentStatus.label}
        >
            <span
                style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    backgroundColor: currentStatus.color,
                }}
            />

            <span>{currentStatus.label}</span>
        </div>
    );
};
