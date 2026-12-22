import type { RequestHandler } from "express";

import {
    loginSchema,
    registerSchema,
} from "../schemas/auth.schema.js";

import {
    loginUser,
    registerUser,
} from "../services/auth.service.js";

import { AppError } from "../utils/app-error.js";
import { setRefreshTokenCookie } from "../utils/auth-cookie.js";
import { generateRefreshToken, hashRefreshToken } from "../utils/refresh-token.js";
import { signAccessToken } from "../utils/jwt.js";
import { SessionModel } from "../models/session.model.js";
import { UserModel } from "../models/user.model.js";
import { env } from "../config/env.js";
import { clearRefreshTokenCookie } from "../utils/auth-cookie.js";


export const registerController: RequestHandler = async (
    req,
    res,
    next,
) => {
    try {
        const result = registerSchema.safeParse(req.body);

        if (!result.success) {
            throw new AppError(
                400,
                result.error.issues[0]?.message ?? "Invalid request data",
            );
        }

        const user = await registerUser(result.data);

        res.status(201).json({
            success: true,
            message: "Registration successful",
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

export const loginController: RequestHandler = async (
    req,
    res,
    next,
) => {
    try {
        // 1. Validate request body
        const result = loginSchema.safeParse(req.body);

        if (!result.success) {
            throw new AppError(
                400,
                result.error.issues[0]?.message ?? "Invalid request data",
            );
        }

        // 2. Authenticate user and create tokens + session
        const loginResult = await loginUser(result.data);

        // 3. Store Refresh Token in HttpOnly Cookie
        setRefreshTokenCookie(res, loginResult.refreshToken);

        // 4. Return Access Token and user information
        res.status(200).json({
            success: true,
            message: "Login successfully",
            data: {
                accessToken: loginResult.accessToken,
                user: loginResult.user,
            },
        });
    } catch (error) {
        next(error);
    }
};



export const refreshTokenController: RequestHandler = async (
    req,
    res,
    next,
) => {
    try {
        // 1. Get Refresh Token from Cookie
        const refreshToken = req.cookies?.refreshToken;

        if (!refreshToken) {
            throw new AppError(401, "Refresh token required");
        }

        // 2. Hash Refresh Token
        const refreshTokenHash = hashRefreshToken(refreshToken);

        // 3. Find Session
        const session = await SessionModel.findOne({
            refreshTokenHash,
            revokedAt: null,
            expiresAt: { $gt: new Date() },
        });

        if (!session) {
            throw new AppError(401, "Invalid or expired refresh token");
        }

        // 4. Find User
        const user = await UserModel.findById(session.userId);

        if (!user) {
            throw new AppError(401, "User not found");
        }

        // 5. Generate new tokens
        const newAccessToken = signAccessToken(user._id.toString());
        const newRefreshToken = generateRefreshToken();

        const newRefreshTokenHash = hashRefreshToken(newRefreshToken);

        // 6. Update Session (Refresh Token Rotation)
        session.refreshTokenHash = newRefreshTokenHash;

        session.expiresAt = new Date(
            Date.now() +
            env.REFRESH_TOKEN_EXPIRES_IN_DAYS *
            24 *
            60 *
            60 *
            1000,
        );

        await session.save();

        // 7. Set new Refresh Token Cookie
        setRefreshTokenCookie(res, newRefreshToken);

        // 8. Return new Access Token
        res.status(200).json({
            success: true,
            message: "Token refreshed successfully",
            data: {
                accessToken: newAccessToken,
            },
        });
    } catch (error) {
        next(error);
    }
};


export const logoutController: RequestHandler = async (
    req,
    res,
    next,
) => {
    try {
        const refreshToken = req.cookies?.refreshToken;

        if (refreshToken) {
            const refreshTokenHash = hashRefreshToken(refreshToken);

            await SessionModel.findOneAndUpdate(
                {
                    refreshTokenHash,
                    revokedAt: null,
                },
                {
                    $set: {
                        revokedAt: new Date(),
                    },
                },
            );
        }

        clearRefreshTokenCookie(res);

        res.status(200).json({
            success: true,
            message: "Logout successfully",
        });
    } catch (error) {
        next(error);
    }
};