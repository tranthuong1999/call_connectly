
import { Router } from "express";
import { loginController, logoutController, refreshTokenController, registerController } from "../controllers/auth.controller.js";

export const authRouter = Router();

authRouter.post("/register", registerController);
authRouter.post("/login", loginController);
authRouter.post("/refresh", refreshTokenController);
authRouter.post("/logout", logoutController);

