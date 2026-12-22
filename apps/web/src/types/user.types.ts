import type { AuthUser } from "./auth.types";

export type UserProfile = AuthUser;

export interface UpdateProfilePayload {
    displayName?: string;
    avatar?: string | null;
}