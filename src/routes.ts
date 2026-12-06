import express from "express";
import authRouter from "./modules/auth/auth.router.js";
import databaseRouter from "./modules/database/database.router.js";
import authenticate from "./middlewares/authenticate.middleware.js";

const router = express.Router();

router.use("/auth", authRouter);
router.use("/database", authenticate, databaseRouter);

export default router;
