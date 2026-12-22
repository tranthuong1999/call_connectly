import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware.js";

import {
    getMeController,
    searchUsersController,
    updateProfileController,
} from "../controllers/user.controller.js";

export const userRouter = Router();

userRouter.get("/me", authenticate, getMeController);

userRouter.patch("/me", authenticate, updateProfileController);

userRouter.get("/search", authenticate, searchUsersController);