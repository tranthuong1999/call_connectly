import { z } from "zod";

export const updateProfileSchema = z
    .object({
        displayName: z
            .string()
            .trim()
            .min(2, "Display name must contain at least 2 characters")
            .max(50, "Display name must not exceed 50 characters")
            .optional(),

        avatar: z.string().url("Invalid avatar URL").nullable().optional(),
    })
    .strict()
    .refine(
        (data) =>
            data.displayName !== undefined || data.avatar !== undefined,
        {
            message: "At least one field must be provided",
        },
    );

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

// User Search
export const searchUsersSchema = z.object({
    q: z
        .string()
        .trim()
        .min(1, "Search keyword is required")
        .max(50, "Search keyword must not exceed 50 characters"),

    page: z.coerce
        .number()
        .int("Page must be an integer")
        .min(1, "Page must be greater than 0")
        .default(1),

    limit: z.coerce
        .number()
        .int("Limit must be an integer")
        .min(1, "Limit must be greater than 0")
        .max(50, "Limit must not exceed 50")
        .default(10),
});

export type SearchUsersInput = z.infer<typeof searchUsersSchema>;
/*
Giải thích ngắn:
- .optional(): Không bắt buộc gửi trường đó.
- .nullable(): Cho phép xóa avatar bằng null.
- .strict(): Từ chối các trường không được phép cập nhật.
- .refine(): Không cho phép gửi body rỗng.
*/
