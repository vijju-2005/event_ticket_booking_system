import { useEffect, useState } from "react";
import { api, type ApiResponse } from "../api";
import type { Booking } from "../types";

export function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get<ApiResponse<Booking[]>>("/bookings/my")
      .then((response) => setBookings(response.data.data))
      .catch((e) => setError(e.response?.data?.message || "Failed to load bookings"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const cancel = async (id: string) => {
    if (!window.confirm("Cancel this booking and restore its tickets?")) return;
    try {
      await api.patch<ApiResponse<Booking>>(`/bookings/${id}/cancel`);
      load();
    } catch (e: unknown) {
      const response = (e as { response?: { data?: { message?: string } } }).response;
      setError(response?.data?.message || "Cancellation failed");
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-bold">My bookings</h1>
      {loading && <p className="py-8">Loading bookings...</p>}
      {error && <p role="alert" className="mt-4 rounded bg-red-50 p-3 text-red-700">{error}</p>}
      {!loading && bookings.length === 0 && <p className="py-8 text-slate-600">You have no bookings yet.</p>}
      <div className="mt-6 space-y-4">
        {bookings.map((booking) => (
          <article key={booking._id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-5">
            <div>
              <p className="font-bold">{booking.eventTitleSnapshot} · {booking.eventCodeSnapshot}</p>
              <p className="text-sm text-slate-600">{booking.numberOfTickets} ticket(s) · ₹{booking.totalPrice}</p>
              <p className="mt-1 text-xs text-slate-500">Booked {new Date(booking.bookingDate).toLocaleString()}</p>
            </div>
            {booking.status === "CONFIRMED" ? (
              <button className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700" onClick={() => cancel(booking._id)}>Cancel</button>
            ) : (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold">Cancelled</span>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}
