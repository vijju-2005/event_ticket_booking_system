import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { cancelBookingHandler, createBookingHandler, getBookingHandler, getMyBookingsHandler } from "../controllers/booking.controller";

export const bookingRouter = Router();
bookingRouter.use(authenticate);
bookingRouter.post("/", createBookingHandler);
bookingRouter.get("/my", getMyBookingsHandler);
bookingRouter.get("/:id", getBookingHandler);
bookingRouter.patch("/:id/cancel", cancelBookingHandler);
