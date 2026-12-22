import mongoose from "mongoose";

import { UserModel } from "../models/user.model.js";
import type {
    SearchUsersInput,
    UpdateProfileInput,
} from "../schemas/user.schema.js";

import { AppError } from "../utils/app-error.js";

export const updateProfile = async (
    userId: string,
    input: UpdateProfileInput,
) => {
    const user = await UserModel.findByIdAndUpdate(
        userId,
        { $set: input },
        {
            new: true,
            runValidators: true,
        },
    );

    if (!user) {
        throw new AppError(404, "User not found");
    }

    return {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        avatar: user.avatar,
        status: user.status,
    };
};

export const searchUsers = async (
    currentUserId: string,
    input: SearchUsersInput,
) => {
    if (!mongoose.isValidObjectId(currentUserId)) {
        throw new AppError(401, "Invalid user identity");
    }

    const { q, page, limit } = input;

    // Escape regex special characters to prevent unintended patterns.
    const escapedKeyword = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const searchRegex = new RegExp(escapedKeyword, "i");

    const filter = {
        _id: { $ne: new mongoose.Types.ObjectId(currentUserId) },
        $or: [
            { username: searchRegex },
            { displayName: searchRegex },
        ],
    };

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
        UserModel.find(filter)
            .select("username displayName avatar status")
            .sort({ username: 1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        UserModel.countDocuments(filter),
    ]);

    return {
        users: users.map((user) => ({
            id: user._id.toString(),
            username: user.username,
            displayName: user.displayName,
            avatar: user.avatar,
            status: user.status,
        })),

        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};
/*
2. Hiểu các phần quan trọng
- RegExp(..., "i"): tìm kiếm không phân biệt chữ hoa/thường.
- escape regex: tránh người dùng nhập ký tự đặc biệt làm thay đổi biểu thức tìm kiếm.
- _id: { $ne: currentUserId }: không trả về chính mình.
- .select(...): chỉ lấy những trường được phép công khai.
- .lean(): trả về plain JavaScript object, phù hợp khi chỉ đọc dữ liệu.
- Promise.all(): chạy truy vấn danh sách và đếm tổng số kết quả song song.
- skip() và limit(): phân trang.
*/ 