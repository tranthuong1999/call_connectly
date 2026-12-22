import { z } from "zod";

export const profileSchema = z.object({
    displayName: z
        .string()
        .trim()
        .min(2, "Display name must contain at least 2 characters")
        .max(50, "Display name must not exceed 50 characters"),

    avatar: z
        .union([
            z.string().trim().url("Invalid avatar URL"),
            z.literal(""),
        ])
        .transform((value) => (value === "" ? null : value)),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;