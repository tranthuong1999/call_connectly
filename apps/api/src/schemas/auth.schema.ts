
import { z } from "zod";

export const registerSchema = z.object({
    username: z
        .string()
        .trim()
        .min(3, "Username must contain at least 3 characters")
        .max(30, "Username must not exceed 30 characters")
        .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers and underscores"),

    email: z
        .string()
        .trim()
        .email("Invalid email address"),

    password: z
        .string()
        .min(8, "Password must contain at least 8 characters")
        .max(72, "Password is too long"),

    displayName: z
        .string()
        .trim()
        .min(2, "Display name must contain at least 2 characters")
        .max(50, "Display name must not exceed 50 characters"),
});

export type RegisterInput = z.infer<typeof registerSchema>;


export const loginSchema = z.object({
    identifier: z
        .string()
        .trim()
        .min(1, "Email or username is required"),

    password: z
        .string()
        .min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;
