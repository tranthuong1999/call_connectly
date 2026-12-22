
import type { RequestHandler } from "express";
import { UserModel } from "../models/user.model.js";
import { verifyAccessToken } from "../utils/jwt.js";
import { AppError } from "../utils/app-error.js";

export const authenticate: RequestHandler = async (
    req,
    res,
    next,
) => {
    try {
        const authorization = req.headers.authorization;
        console.log("authorization", authorization)

        if (!authorization?.startsWith("Bearer ")) {
            throw new AppError(401, "Authentication required");
        }

        const token = authorization.slice(7);

        const payload = verifyAccessToken(token);

        const user = await UserModel.findById(payload.sub);

        if (!user) {
            throw new AppError(401, "User not found");
        }

        res.locals.user = user;

        next();
    } catch (error) {
        if (error instanceof AppError) {
            next(error);
            return;
        }

        next(new AppError(401, "Invalid or expired access token"));
    }
};
