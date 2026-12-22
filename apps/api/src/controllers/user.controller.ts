import type { RequestHandler } from "express";

import {
    searchUsersSchema,
    updateProfileSchema,
} from "../schemas/user.schema.js";

import {
    searchUsers,
    updateProfile,
} from "../services/user.service.js";

import { AppError } from "../utils/app-error.js";

export const getMeController: RequestHandler = (_req, res) => {
    const user = res.locals.user;

    res.status(200).json({
        success: true,
        message: "Get current user successfully",
        data: {
            id: user._id.toString(),
            username: user.username,
            email: user.email,
            displayName: user.displayName,
            avatar: user.avatar,
            status: user.status,
        },
    });
};

export const updateProfileController: RequestHandler = async (
    req,
    res,
    next,
) => {
    try {
        const result = updateProfileSchema.safeParse(req.body);

        if (!result.success) {
            throw new AppError(400, "Invalid profile data");
        }

        const user = await updateProfile(
            res.locals.user._id.toString(),
            result.data,
        );

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

export const searchUsersController: RequestHandler = async (
    req,
    res,
    next,
) => {
    try {
        const result = searchUsersSchema.safeParse(req.query);

        if (!result.success) {
            throw new AppError(400, "Invalid search parameters");
        }

        const currentUserId = res.locals.user._id.toString();

        const data = await searchUsers(currentUserId, result.data);

        res.status(200).json({
            success: true,
            message: "Users found successfully",
            data,
        });
    } catch (error) {
        next(error);
    }
};
/*
Điểm cần hiểu:
1. safeParse() kiểm tra dữ liệu đầu vào.
2. Nếu không hợp lệ, trả lỗi 400.
3. Lấy ID người dùng từ res.locals.user do authenticate cung cấp.
4. Gọi updateProfile() để xử lý MongoDB.
5. Trả về Profile mới nhất.
*/ 