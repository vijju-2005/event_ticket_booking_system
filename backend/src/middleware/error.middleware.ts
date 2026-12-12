import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/errors";

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    return res.status(400).json({ success: false, message: error.issues[0]?.message || "Invalid request" });
  }
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({ success: false, message: error.message });
  }
  if (error && typeof error === "object" && "code" in error && error.code === 11000) {
    return res.status(409).json({ success: false, message: "Duplicate value" });
  }
  console.error(error);
  return res.status(500).json({ success: false, message: "Internal server error" });
}
