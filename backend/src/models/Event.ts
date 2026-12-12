import { Document, model, Schema } from "mongoose";

export interface IEvent extends Document {
  title: string;
  description: string;
  eventCode: string;
  category: string;
  venue: string;
  city: string;
  eventDate: Date;
  startTime: string;
  endTime: string;
  ticketPrice: number;
  totalSeats: number;
  availableSeats: number;
  image?: string;
}

const eventSchema = new Schema<IEvent>({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  eventCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
  category: { type: String, required: true, trim: true },
  venue: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  eventDate: { type: Date, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  ticketPrice: { type: Number, required: true, min: 0.01 },
  totalSeats: { type: Number, required: true, min: 1 },
  availableSeats: { type: Number, required: true, min: 0 },
  image: { type: String, default: "" }
}, { timestamps: true });

eventSchema.pre("validate", function () {
  if (this.availableSeats > this.totalSeats) {
    throw new Error("Available seats cannot exceed total seats");
  }
});

export const Event = model<IEvent>("Event", eventSchema);
