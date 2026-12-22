import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
    PORT: z.coerce.number().default(4000),

    CLIENT_URL: z.string().url(),

    MONGODB_URI: z.string().min(1),

    JWT_ACCESS_SECRET: z.string().min(32),
    JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),

    REFRESH_TOKEN_EXPIRES_IN_DAYS: z.coerce.number().default(7),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    console.error(
        "Invalid environment variables:",
        parsed.error.flatten(),
    );

    process.exit(1);
}

export const env = {
    PORT: parsed.data.PORT,
    CLIENT_URL: parsed.data.CLIENT_URL,
    MONGODB_URI: parsed.data.MONGODB_URI,
    JWT_ACCESS_SECRET: parsed.data.JWT_ACCESS_SECRET,
    JWT_ACCESS_EXPIRES_IN: parsed.data.JWT_ACCESS_EXPIRES_IN,
    REFRESH_TOKEN_EXPIRES_IN_DAYS:
        parsed.data.REFRESH_TOKEN_EXPIRES_IN_DAYS,
};