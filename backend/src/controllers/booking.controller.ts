import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import { bookingSchema } from "../validators/booking.validator";
import { cancelBooking, createBooking, getBooking, getMyBookings } from "../services/booking.service";

export async function createBookingHandler(req: AuthRequest, res: Response) {
  const input = bookingSchema.parse(req.body);
  const data = await createBooking(req.user!.id, input.eventId, input.numberOfTickets);
  res.status(201).json({ success: true, message: "Booking confirmed successfully", data });
}

export async function getMyBookingsHandler(req: AuthRequest, res: Response) {
  const data = await getMyBookings(req.user!.id);
  res.status(200).json({ success: true, message: "Bookings retrieved successfully", data });
}

export async function getBookingHandler(req: AuthRequest, res: Response) {
  const id = req.params.id;
  const data = await getBooking(req.user!.id, Array.isArray(id) ? id[0] : id);
  res.status(200).json({ success: true, message: "Booking retrieved successfully", data });
}

export async function cancelBookingHandler(req: AuthRequest, res: Response) {
  const id = req.params.id;
  const data = await cancelBooking(req.user!.id, Array.isArray(id) ? id[0] : id);
  res.status(200).json({ success: true, message: "Booking cancelled successfully", data });
}
