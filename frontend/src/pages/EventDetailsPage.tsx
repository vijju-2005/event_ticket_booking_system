import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, type ApiResponse } from "../api";
import { FormField } from "../components/FormField";
import { Modal } from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import type { Booking, EventItem } from "../types";
import { formatEventDate, formatRupees } from "../utils/format";

export function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get<ApiResponse<EventItem>>(`/events/${id}`)
      .then((response) => { if (active) { setEvent(response.data.data); setError(""); } })
      .catch((e: unknown) => { if (active) setError(apiError(e, "We couldn’t find this event.")); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, retry]);

  const ticketCount = Number(quantity);
  const quantityError = !quantity.trim() || !Number.isInteger(ticketCount) || ticketCount < 1
    ? "Choose at least 1 ticket."
    : event && ticketCount > event.availableSeats ? `Only ${event.availableSeats} ticket(s) are available.` : "";

  const book = async (formEvent: FormEvent) => {
    formEvent.preventDefault();
    if (!user) { navigate("/login"); return; }
    if (quantityError || !event) { setError(quantityError); return; }
    setError("");
    setSubmitting(true);
    try {
      const response = await api.post<ApiResponse<Booking>>("/bookings", { eventId: id, numberOfTickets: ticketCount });
      setBooking(response.data.data);
    } catch (e: unknown) {
      setError(apiError(e, "Booking failed. Please try again."));
    } finally { setSubmitting(false); }
  };

  if (loading) return <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"><div className="skeleton h-80 rounded-3xl" /></main>;
  if (!event) return <main className="mx-auto max-w-3xl px-4 py-16 text-center"><h1 className="text-2xl font-extrabold">Event unavailable</h1><p role="alert" className="mt-2 text-slate-600">{error}</p><div className="mt-6 flex justify-center gap-3"><button className="secondary-button" onClick={() => setRetry(value => value + 1)}>Try again</button><Link className="primary-button" to="/events">Browse events</Link></div></main>;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link to="/events" className="text-sm font-bold text-indigo-700 hover:text-indigo-900">← All events</Link>
      <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="relative h-64 bg-gradient-to-br from-indigo-500 to-violet-700 sm:h-96">
            {event.image ? <img src={event.image} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-8xl font-black text-white/80" aria-hidden="true">{event.title.slice(0, 1)}</div>}
            <span className="absolute bottom-5 left-5 rounded-full bg-white/95 px-4 py-2 text-sm font-bold text-indigo-800">{event.category}</span>
          </div>
          <div className="p-5 sm:p-8">
            <p className="text-sm font-semibold text-slate-500">{formatEventDate(event.eventDate)} · {event.startTime} – {event.endTime}</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">{event.title}</h1>
            <p className="mt-5 whitespace-pre-line leading-7 text-slate-600">{event.description}</p>
            <div className="mt-7 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
              <div><p className="text-xs font-bold uppercase tracking-wider text-slate-500">Location</p><p className="mt-1 font-bold text-slate-900">{event.venue}</p><p className="text-sm text-slate-600">{event.city}</p></div>
              <div><p className="text-xs font-bold uppercase tracking-wider text-slate-500">Availability</p><p className="mt-1 font-bold text-slate-900">{event.availableSeats > 0 ? `${event.availableSeats} tickets available` : "Sold out"}</p><p className="text-sm text-slate-600">Ticket price {formatRupees(event.ticketPrice)}</p></div>
            </div>
          </div>
        </article>
        <form onSubmit={book} noValidate className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <p className="text-sm font-semibold text-slate-500">Tickets from</p>
          <p className="mt-1 text-3xl font-extrabold text-slate-950">{formatRupees(event.ticketPrice)} <span className="text-sm font-medium text-slate-500">/ ticket</span></p>
          <div className="mt-6">
            <FormField id="quantity" label="Number of tickets" error={error || quantityError}>
              <input id="quantity" aria-invalid={Boolean(error || quantityError)} className={`form-input mt-1.5 w-full rounded-xl border bg-white px-3.5 py-3 ${error || quantityError ? "border-rose-400" : "border-slate-200"}`} type="number" min="1" max={event.availableSeats} step="1" value={quantity} onChange={(e) => { setQuantity(e.target.value); setError(""); }} />
            </FormField>
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
            <span className="text-slate-600">{quantity || 0} ticket(s)</span><span className="font-bold text-slate-950">{formatRupees((Number.isFinite(ticketCount) ? ticketCount : 0) * event.ticketPrice)}</span>
          </div>
          <button className="primary-button mt-5 w-full" disabled={event.availableSeats < 1 || submitting} type="submit">{submitting ? "Booking…" : !user ? "Log in to book" : "Book tickets"}</button>
          <p className="mt-3 text-center text-xs text-slate-500">Your booking is confirmed only after checkout completes.</p>
        </form>
      </div>
      {booking && (
        <Modal title="You’re going!" onClose={() => setBooking(null)} footer={<><button className="secondary-button" onClick={() => setBooking(null)}>Close</button><button className="primary-button" onClick={() => navigate("/bookings")}>View my bookings</button></>}>
          <div className="flex items-start gap-3 rounded-2xl bg-emerald-50 p-4 text-emerald-900">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-bold text-white" aria-hidden="true">✓</span>
            <div><p className="font-extrabold">Ticket Booked Successfully!</p><p className="mt-1 text-sm">Your booking is confirmed. We can’t wait to see you there.</p></div>
          </div>
          <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 text-sm">
            <dt className="text-slate-500">Event</dt><dd className="text-right font-bold text-slate-900">{booking.eventTitleSnapshot}</dd>
            <dt className="text-slate-500">Tickets</dt><dd className="text-right font-bold text-slate-900">{booking.numberOfTickets}</dd>
            <dt className="text-slate-500">Total</dt><dd className="text-right font-bold text-slate-900">{formatRupees(booking.totalPrice)}</dd>
            <dt className="text-slate-500">Reference</dt><dd className="break-all text-right font-mono text-xs font-bold text-slate-900">{booking._id}</dd>
            <dt className="text-slate-500">Status</dt><dd className="text-right font-bold text-emerald-700">{booking.status}</dd>
          </dl>
        </Modal>
      )}
    </main>
  );
}

function apiError(error: unknown, fallback: string) {
  if (typeof error === "object" && error && "response" in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) return response.data.message;
  }
  return fallback;
}
