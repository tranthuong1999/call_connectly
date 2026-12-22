import bcrypt from "bcrypt";
import { UserModel } from "../models/user.model.js";
import { SessionModel } from "../models/session.model.js";
import type {
    RegisterInput,
    LoginInput,
} from "../schemas/auth.schema.js";

import { env } from "../config/env.js";
import { AppError } from "../utils/app-error.js";
import { signAccessToken } from "../utils/jwt.js";

import {
    generateRefreshToken,
    hashRefreshToken,
} from "../utils/refresh-token.js";

export const registerUser = async (input: RegisterInput) => {
    const normalizedEmail = input.email.toLowerCase();
    const normalizedUsername = input.username.toLowerCase();

    const existingUser = await UserModel.findOne({
        $or: [
            { email: normalizedEmail },
            { username: normalizedUsername },
        ],
    });

    if (existingUser) {
        throw new AppError(409, "Username or email already exists");
    }

    const passwordHash = await bcrypt.hash(input.password, 12);

    const user = await UserModel.create({
        username: normalizedUsername,
        email: normalizedEmail,
        passwordHash,
        displayName: input.displayName,
    });

    return {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        avatar: user.avatar,
        status: user.status,
        createdAt: user.createdAt,
    };
};

export const loginUser = async (input: LoginInput) => {
    const identifier = input.identifier.toLowerCase();

    const user = await UserModel.findOne({
        $or: [
            { email: identifier },
            { username: identifier },
        ],
    }).select("+passwordHash");

    if (!user) {
        throw new AppError(401, "Invalid email/username or password");
    }

    const isPasswordValid = await bcrypt.compare(
        input.password,
        user.passwordHash,
    );

    if (!isPasswordValid) {
        throw new AppError(401, "Invalid email/username or password");
    }

    // Generate Access Token
    const accessToken = signAccessToken(user._id.toString());

    // Generate Refresh Token
    const refreshToken = generateRefreshToken();

    // Calculate Session expiration
    const expiresAt = new Date(
        Date.now() +
        env.REFRESH_TOKEN_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000,
    );

    // Save Session to MongoDB
    await SessionModel.create({
        userId: user._id,
        refreshTokenHash: hashRefreshToken(refreshToken),
        expiresAt,
    });

    return {
        accessToken,
        refreshToken,
        user: {
            id: user._id.toString(),
            username: user.username,
            email: user.email,
            displayName: user.displayName,
            avatar: user.avatar,
            status: user.status,
        },
    };
};