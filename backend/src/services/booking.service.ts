import { Types } from "mongoose";
import { Booking } from "../models/Booking";
import { Event } from "../models/Event";
import { AppError } from "../utils/errors";

export async function createBooking(userId: string, eventId: string, numberOfTickets: number) {
  if (!Types.ObjectId.isValid(eventId)) throw new AppError(400, "Invalid event ID");
  const event = await Event.findById(eventId);
  if (!event) throw new AppError(404, "Event not found");
  if (event.eventDate.getTime() <= Date.now()) throw new AppError(400, "Cannot book a past event");
  if (event.availableSeats < numberOfTickets) throw new AppError(409, "Insufficient available seats");

  const updated = await Event.findOneAndUpdate(
    { _id: eventId, availableSeats: { $gte: numberOfTickets }, eventDate: { $gt: new Date() } },
    { $inc: { availableSeats: -numberOfTickets } },
    { new: true }
  );
  if (!updated) throw new AppError(409, "Insufficient available seats");

  try {
    const booking = await Booking.create({
      user: userId,
      event: eventId,
      numberOfTickets,
      totalPrice: numberOfTickets * updated.ticketPrice,
      status: "CONFIRMED",
      eventTitleSnapshot: updated.title,
      eventCodeSnapshot: updated.eventCode
    });
    return booking;
  } catch (error) {
    await Event.updateOne({ _id: eventId }, { $inc: { availableSeats: numberOfTickets } });
    throw error;
  }
}

export async function getMyBookings(userId: string) {
  return Booking.find({ user: userId }).populate("event").sort({ bookingDate: -1 });
}

export async function getBooking(userId: string, bookingId: string) {
  if (!Types.ObjectId.isValid(bookingId)) throw new AppError(400, "Invalid booking ID");
  const booking = await Booking.findOne({ _id: bookingId, user: userId }).populate("event");
  if (!booking) throw new AppError(404, "Booking not found");
  return booking;
}

export async function cancelBooking(userId: string, bookingId: string) {
  if (!Types.ObjectId.isValid(bookingId)) throw new AppError(400, "Invalid booking ID");
  const booking = await Booking.findOne({ _id: bookingId, user: userId });
  if (!booking) throw new AppError(404, "Booking not found");
  if (booking.status === "CANCELLED") throw new AppError(409, "Booking is already cancelled");

  const event = await Event.findById(booking.event);
  if (!event) throw new AppError(404, "Event not found");
  if (event.eventDate.getTime() <= Date.now()) throw new AppError(400, "Cannot cancel after the event starts");

  const cancelled = await Booking.findOneAndUpdate(
    { _id: bookingId, user: userId, status: "CONFIRMED" },
    { status: "CANCELLED" },
    { new: true }
  );
  if (!cancelled) throw new AppError(409, "Booking is already cancelled");

  try {
    const restored = await Event.findOneAndUpdate(
      {
        _id: booking.event,
        $expr: {
          $lte: [
            { $add: ["$availableSeats", booking.numberOfTickets] },
            "$totalSeats"
          ]
        }
      },
      { $inc: { availableSeats: booking.numberOfTickets } },
      { new: true }
    );
    if (!restored) {
      await Booking.updateOne({ _id: bookingId }, { status: "CONFIRMED" });
      throw new AppError(409, "Could not restore event seats safely");
    }
  } catch (error) {
    await Booking.updateOne({ _id: bookingId }, { status: "CONFIRMED" });
    throw error;
  }
  return cancelled;
}
