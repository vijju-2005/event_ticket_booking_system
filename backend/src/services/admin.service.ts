import { Booking } from "../models/Booking";
import { Event } from "../models/Event";

export async function listAdminEvents(query: Record<string, unknown>) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 12, 1), 100);
  const [items, total] = await Promise.all([
    Event.find().sort({ eventDate: 1 }).skip((page - 1) * limit).limit(limit),
    Event.countDocuments()
  ]);
  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getAdminOverview() {
  const [totalEvents, availableEvents, totalBookings, recentBookings] = await Promise.all([
    Event.countDocuments(),
    Event.countDocuments({ eventDate: { $gt: new Date() }, availableSeats: { $gt: 0 } }),
    Booking.countDocuments(),
    Booking.find().sort({ bookingDate: -1 }).limit(8).populate("user", "name email").lean()
  ]);
  return { totalEvents, availableEvents, totalBookings, recentBookings };
}
