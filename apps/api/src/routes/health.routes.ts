import { Router } from "express";

const healthRouter = Router();

healthRouter.get("/health", (_req, res) => {
    return res.status(200).json({
        success: true,
        message: "Connectly API is running",
        data: {
            status: "ok",
            timestamp: new Date().toISOString(),
        },
    });
});

export default healthRouter;