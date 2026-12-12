import { useEffect, useState, type FormEvent } from "react";
import { api, type ApiResponse } from "../api";
import type { EventItem } from "../types";

const emptyEvent = {
  title: "", description: "", eventCode: "", category: "", venue: "", city: "",
  eventDate: "", startTime: "18:00", endTime: "21:00", ticketPrice: 500, totalSeats: 100, image: ""
};

export function AdminPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [form, setForm] = useState(emptyEvent);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = () => api.get<ApiResponse<{ items: EventItem[] }>>("/events", { params: { limit: 100 } })
    .then((response) => setEvents(response.data.data.items))
    .catch((e) => setError(e.response?.data?.message || "Failed to load events"));

  useEffect(() => { void load(); }, []);

  const create = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await api.post<ApiResponse<EventItem>>("/events", {
        ...form, eventDate: new Date(`${form.eventDate}T${form.startTime}:00`)
      });
      setMessage("Event created");
      setForm(emptyEvent);
      load();
    } catch (e: unknown) {
      const response = (e as { response?: { data?: { message?: string } } }).response;
      setError(response?.data?.message || "Failed to create event");
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this event?")) return;
    try { await api.delete(`/events/${id}`); load(); }
    catch (e: unknown) {
      const response = (e as { response?: { data?: { message?: string } } }).response;
      setError(response?.data?.message || "Failed to delete event");
    }
  };

  const set = (key: keyof typeof emptyEvent, value: string | number) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold">Admin dashboard</h1>
      {message && <p role="status" className="mt-4 rounded bg-green-50 p-3 text-green-700">{message}</p>}
      {error && <p role="alert" className="mt-4 rounded bg-red-50 p-3 text-red-700">{error}</p>}
      <form onSubmit={create} className="mt-6 grid gap-3 rounded-xl border bg-white p-5 md:grid-cols-2">
        {(["title","description","eventCode","category","venue","city","startTime","endTime"] as const).map((key) => (
          <label key={key} className="text-sm font-medium capitalize">{key.replace(/([A-Z])/g, " $1")}
            <input className="mt-1 w-full rounded border px-3 py-2" value={form[key]} onChange={(e) => set(key, e.target.value)} required />
          </label>
        ))}
        <label className="text-sm font-medium">Event date<input className="mt-1 w-full rounded border px-3 py-2" type="date" value={form.eventDate} onChange={(e) => set("eventDate", e.target.value)} required /></label>
        <label className="text-sm font-medium">Ticket price<input className="mt-1 w-full rounded border px-3 py-2" type="number" min="0.01" value={form.ticketPrice} onChange={(e) => set("ticketPrice", Number(e.target.value))} required /></label>
        <label className="text-sm font-medium">Total seats<input className="mt-1 w-full rounded border px-3 py-2" type="number" min="1" value={form.totalSeats} onChange={(e) => set("totalSeats", Number(e.target.value))} required /></label>
        <label className="text-sm font-medium">Image URL<input className="mt-1 w-full rounded border px-3 py-2" value={form.image} onChange={(e) => set("image", e.target.value)} /></label>
        <button className="mt-6 rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white md:col-span-2" type="submit">Create event</button>
      </form>
      <section className="mt-8">
        <h2 className="mb-3 text-xl font-bold">Event inventory</h2>
        <div className="space-y-3">
          {events.map((event) => (
            <article key={event._id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-white p-4">
              <div><p className="font-bold">{event.title}</p><p className="text-sm text-slate-600">{event.availableSeats} / {event.totalSeats} seats available</p></div>
              <button className="rounded border border-red-300 px-3 py-2 text-sm text-red-700" onClick={() => remove(event._id)}>Delete</button>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
