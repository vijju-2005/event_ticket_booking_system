import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, type ApiResponse } from "../api";
import { Modal } from "../components/Modal";
import { useToast } from "../components/Toast";
import type { Booking } from "../types";
import { formatEventDate, formatRupees } from "../utils/format";

export function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const notify = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get<ApiResponse<Booking[]>>("/bookings/my");
      setBookings(response.data.data);
      setError("");
    } catch (e: unknown) {
      setError(apiError(e, "Failed to load bookings. Please try again."));
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const cancel = async () => {
    if (!cancelId) return;
    setCancelling(true);
    try {
      await api.patch<ApiResponse<Booking>>(`/bookings/${cancelId}/cancel`);
      setCancelId(null);
      notify("success", "Booking Cancelled Successfully!");
      await load();
    } catch (e: unknown) {
      notify("error", apiError(e, "Cancellation failed. Please try again."));
    } finally { setCancelling(false); }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">Your plans</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">My bookings</h1>
        <p className="mt-2 text-slate-600">All your upcoming experiences, together in one place.</p>
      </div>
      {loading && <div className="space-y-4" aria-label="Loading bookings">{[1, 2, 3].map(key => <div key={key} className="skeleton h-28 rounded-2xl" />)}</div>}
      {!loading && error && <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-800"><p className="font-bold">We couldn’t load your bookings.</p><p className="mt-1 text-sm">{error}</p><button className="mt-3 rounded-lg bg-white px-4 py-2 text-sm font-bold shadow-sm" onClick={() => void load()}>Try again</button></div>}
      {!loading && !error && bookings.length === 0 && (
        <section className="rounded-3xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-2xl text-indigo-700" aria-hidden="true">✦</div>
          <h2 className="mt-4 text-xl font-extrabold text-slate-950">Nothing booked. Yet.</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-600">Your next great memory is only a few clicks away.</p>
          <Link className="primary-button mt-5" to="/events">Explore events</Link>
        </section>
      )}
      {!loading && !error && bookings.length > 0 && (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <article key={booking._id} className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-extrabold text-slate-950">{booking.eventTitleSnapshot}</h2>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${booking.status === "CONFIRMED" ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{booking.status === "CONFIRMED" ? "Confirmed" : "Cancelled"}</span>
                </div>
                <p className="mt-1 text-sm text-slate-600">{booking.numberOfTickets} ticket(s) <span className="px-1 text-slate-300">·</span> {formatRupees(booking.totalPrice)}</p>
                {booking.event?.eventDate && <p className="mt-1 text-sm text-slate-500">{formatEventDate(booking.event.eventDate)} · {booking.event.city}</p>}
                <p className="mt-2 text-xs text-slate-500">Ref. <span className="font-mono">{booking._id}</span> <span className="px-1">·</span> Booked {new Date(booking.bookingDate).toLocaleDateString("en-IN")}</p>
              </div>
              {booking.status === "CONFIRMED" && <button className="min-h-11 rounded-xl border border-rose-200 px-4 py-2 text-sm font-bold text-rose-700 transition hover:bg-rose-50 sm:shrink-0" onClick={() => setCancelId(booking._id)}>Cancel booking</button>}
            </article>
          ))}
        </div>
      )}
      {cancelId && <Modal title="Cancel this booking?" onClose={() => setCancelId(null)} footer={<><button className="secondary-button" disabled={cancelling} onClick={() => setCancelId(null)}>Keep booking</button><button className="primary-button !bg-rose-600 hover:!bg-rose-700" disabled={cancelling} onClick={() => void cancel()}>{cancelling ? "Cancelling…" : "Yes, cancel"}</button></>}>
        <p className="text-sm leading-6 text-slate-600">Are you sure you want to cancel? The tickets will be returned to availability.</p>
      </Modal>}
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
