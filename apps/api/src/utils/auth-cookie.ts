import type { CookieOptions, Response } from "express";

const refreshCookieOptions: CookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth",
};

export const setRefreshTokenCookie = (
    res: Response,
    token: string,
) => {
    res.cookie("refreshToken", token, {
        ...refreshCookieOptions,
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });
};

export const clearRefreshTokenCookie = (res: Response) => {
    res.clearCookie("refreshToken", refreshCookieOptions);
};