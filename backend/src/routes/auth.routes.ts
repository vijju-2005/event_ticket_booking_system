import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { loginUser, registerUser } from "../controllers/auth.controller";

export const authRouter = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true });
authRouter.post("/register", authLimiter, registerUser);
authRouter.post("/login", authLimiter, loginUser);
