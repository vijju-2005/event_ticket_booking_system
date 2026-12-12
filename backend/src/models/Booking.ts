import { Document, model, Schema, Types } from "mongoose";

export type BookingStatus = "CONFIRMED" | "CANCELLED";

export interface IBooking extends Document {
  user: Types.ObjectId;
  event: Types.ObjectId;
  numberOfTickets: number;
  totalPrice: number;
  bookingDate: Date;
  status: BookingStatus;
  eventTitleSnapshot: string;
  eventCodeSnapshot: string;
}

const bookingSchema = new Schema<IBooking>({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  event: { type: Schema.Types.ObjectId, ref: "Event", required: true },
  numberOfTickets: { type: Number, required: true, min: 1 },
  totalPrice: { type: Number, required: true, min: 0 },
  bookingDate: { type: Date, default: Date.now },
  status: { type: String, enum: ["CONFIRMED", "CANCELLED"], default: "CONFIRMED" },
  eventTitleSnapshot: { type: String, required: true },
  eventCodeSnapshot: { type: String, required: true }
}, { timestamps: true });

export const Booking = model<IBooking>("Booking", bookingSchema);
