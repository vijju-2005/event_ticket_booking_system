export type Role = "USER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface EventItem {
  _id: string;
  title: string;
  description: string;
  eventCode: string;
  category: string;
  venue: string;
  city: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  ticketPrice: number;
  totalSeats: number;
  availableSeats: number;
  image?: string;
}

export interface Booking {
  _id: string;
  numberOfTickets: number;
  totalPrice: number;
  bookingDate: string;
  status: "CONFIRMED" | "CANCELLED";
  eventTitleSnapshot: string;
  eventCodeSnapshot: string;
  event?: EventItem;
}

export interface AdminBooking extends Omit<Booking, "event"> {
  user?: { name: string; email: string } | null;
}

export interface AdminOverview {
  totalEvents: number;
  availableEvents: number;
  totalBookings: number;
  recentBookings: AdminBooking[];
}
