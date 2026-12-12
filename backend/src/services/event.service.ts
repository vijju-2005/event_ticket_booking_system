import { Event } from "../models/Event";
import { AppError } from "../utils/errors";
import { Types } from "mongoose";

export async function createEvent(input: Record<string, unknown>) {
  if (input.eventDate instanceof Date && input.eventDate.getTime() <= Date.now()) {
    throw new AppError(400, "Event date must be in the future");
  }
  const data = {
    ...input,
    totalSeats: input.totalSeats as number,
    availableSeats: (input.availableSeats as number | undefined) ?? (input.totalSeats as number)
  };
  return Event.create(data);
}

export async function listEvents(query: Record<string, unknown>) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 12, 1), 100);
  const filter: Record<string, unknown> = { eventDate: { $gte: new Date() } };
  if (typeof query.search === "string" && query.search.trim()) {
    filter.$or = [
      { title: { $regex: query.search.trim(), $options: "i" } },
      { eventCode: { $regex: query.search.trim(), $options: "i" } }
    ];
  }
  if (typeof query.category === "string" && query.category) filter.category = query.category;
  if (typeof query.city === "string" && query.city) filter.city = { $regex: `^${query.city}$`, $options: "i" };
  if (typeof query.date === "string" && query.date) {
    const start = new Date(`${query.date}T00:00:00.000Z`);
    const end = new Date(`${query.date}T23:59:59.999Z`);
    if (!Number.isNaN(start.getTime())) filter.eventDate = { $gte: start, $lte: end };
  }
  const [items, total] = await Promise.all([
    Event.find(filter).sort({ eventDate: 1 }).skip((page - 1) * limit).limit(limit),
    Event.countDocuments(filter)
  ]);
  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getEvent(id: string) {
  if (!Types.ObjectId.isValid(id)) throw new AppError(400, "Invalid event ID");
  const event = await Event.findById(id);
  if (!event) throw new AppError(404, "Event not found");
  return event;
}

export async function updateEvent(id: string, input: Record<string, unknown>) {
  if (!Types.ObjectId.isValid(id)) throw new AppError(400, "Invalid event ID");
  const event = await Event.findById(id);
  if (!event) throw new AppError(404, "Event not found");
  const bookedSeats = event.totalSeats - event.availableSeats;
  if (typeof input.totalSeats === "number" && input.totalSeats < bookedSeats) {
    throw new AppError(400, "Cannot reduce total seats below already booked seats");
  }
  if (typeof input.totalSeats === "number") {
    input.availableSeats = input.totalSeats - bookedSeats;
  } else if (typeof input.availableSeats === "number") {
    if (input.availableSeats > event.totalSeats) throw new AppError(400, "Available seats cannot exceed total seats");
    if (input.availableSeats < bookedSeats) throw new AppError(400, "Available seats cannot be below already booked seats");
  }
  Object.assign(event, input);
  await event.save();
  return event;
}

export async function deleteEvent(id: string) {
  if (!Types.ObjectId.isValid(id)) throw new AppError(400, "Invalid event ID");
  const event = await Event.findByIdAndDelete(id);
  if (!event) throw new AppError(404, "Event not found");
}
