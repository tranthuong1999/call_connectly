
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export interface AccessTokenPayload {
    sub: string;
}

export const signAccessToken = (userId: string): string => {
    return jwt.sign(
        { sub: userId },
        env.JWT_ACCESS_SECRET,
        {
            expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions["expiresIn"],
        },
    );
};


export const verifyAccessToken = (
    token: string,
): AccessTokenPayload => {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET);

    if (
        typeof payload === "string" ||
        typeof payload.sub !== "string"
    ) {
        throw new Error("Invalid access token payload");
    }

    return {
        sub: payload.sub,
    };
};
