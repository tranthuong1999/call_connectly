
import { api } from "./api";

export interface HealthResponse {
    success: boolean;
    message: string;
    data: {
        status: string;
        timestamp: string;
    };
}

export const getHealth = async (): Promise<HealthResponse> => {
    const response = await api.get<HealthResponse>("/health");

    return response.data;
};
