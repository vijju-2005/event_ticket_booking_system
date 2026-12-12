import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, type ApiResponse } from "../api";
import { useAuth } from "../context/AuthContext";
import type { EventItem } from "../types";

export function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api.get<ApiResponse<EventItem>>(`/events/${id}`)
      .then((response) => setEvent(response.data.data))
      .catch((e) => setError(e.response?.data?.message || "Event not found"));
  }, [id]);

  const book = async (formEvent: FormEvent) => {
    formEvent.preventDefault();
    if (!user) { navigate("/login"); return; }
    setError("");
    setSuccess("");
    try {
      await api.post<ApiResponse<unknown>>("/bookings", { eventId: id, numberOfTickets: quantity });
      setSuccess("Booking confirmed!");
      navigate("/bookings");
    } catch (e: unknown) {
      const response = (e as { response?: { data?: { message?: string } } }).response;
      setError(response?.data?.message || "Booking failed");
    }
  };

  if (error && !event) return <main className="mx-auto max-w-4xl px-4 py-12"><p role="alert" className="rounded bg-red-50 p-4 text-red-700">{error}</p></main>;
  if (!event) return <main className="py-12 text-center">Loading event...</main>;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="grid gap-6 rounded-xl border bg-white p-6 md:grid-cols-[1fr_260px]">
        <div>
          <p className="text-sm font-semibold text-indigo-600">{event.category}</p>
          <h1 className="mt-2 text-3xl font-bold">{event.title}</h1>
          <p className="mt-4 text-slate-600">{event.description}</p>
          <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="font-semibold">Date</dt><dd>{new Date(event.eventDate).toLocaleDateString()}</dd></div>
            <div><dt className="font-semibold">Time</dt><dd>{event.startTime} - {event.endTime}</dd></div>
            <div><dt className="font-semibold">Venue</dt><dd>{event.venue}</dd></div>
            <div><dt className="font-semibold">City</dt><dd>{event.city}</dd></div>
          </dl>
        </div>
        <form onSubmit={book} className="rounded-lg bg-slate-50 p-4">
          <p className="text-sm text-slate-600">Ticket price</p>
          <p className="text-2xl font-bold">₹{event.ticketPrice}</p>
          <label className="mt-5 block text-sm font-semibold">Tickets
            <input className="mt-1 w-full rounded border px-3 py-2" type="number" min="1" max={event.availableSeats} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
          </label>
          <p className="mt-3 text-sm">Available: {event.availableSeats}</p>
          <p className="mt-2 text-lg font-bold">Total: ₹{quantity * event.ticketPrice}</p>
          {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
          {success && <p role="status" className="mt-3 text-sm text-green-700">{success}</p>}
          <button className="mt-4 w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white disabled:opacity-50" disabled={event.availableSeats < 1} type="submit">Book tickets</button>
        </form>
      </div>
    </main>
  );
}
