import { z } from "zod";

export const bookingSchema = z.object({
  eventId: z.string().min(1),
  numberOfTickets: z.number().int().positive()
});
