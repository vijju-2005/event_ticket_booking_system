import { z } from "zod";

export const eventSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  eventCode: z.string().trim().min(1),
  category: z.string().trim().min(1),
  venue: z.string().trim().min(1),
  city: z.string().trim().min(1),
  eventDate: z.coerce.date(),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  ticketPrice: z.number().positive(),
  totalSeats: z.number().int().positive(),
  availableSeats: z.number().int().min(0).optional(),
  image: z.string().optional()
}).refine((value) => value.availableSeats === undefined || value.availableSeats <= value.totalSeats, {
  path: ["availableSeats"],
  message: "Available seats cannot exceed total seats"
});
