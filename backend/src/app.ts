import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import { authRouter } from "./routes/auth.routes";
import { bookingRouter } from "./routes/booking.routes";
import { eventRouter } from "./routes/event.routes";
import { adminRouter } from "./routes/admin.routes";
import { errorHandler } from "./middleware/error.middleware";

export const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true
}));
app.use(express.json({ limit: "1mb" }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));

app.get("/api/health", (_req, res) => {
  res.status(200).json({ success: true, message: "API is healthy", data: { status: "ok" } });
});
app.use("/api/auth", authRouter);
app.use("/api/events", eventRouter);
app.use("/api/bookings", bookingRouter);
app.use("/api/admin", adminRouter);
app.use(errorHandler);
