import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, type ApiResponse } from "../api";
import { FormField, TextInput } from "../components/FormField";
import { Modal } from "../components/Modal";
import { useToast } from "../components/Toast";
import type { AdminOverview, EventItem } from "../types";
import { formatEventDate, formatRupees } from "../utils/format";

const emptyEvent = {
  title: "", description: "", eventCode: "", category: "", venue: "", city: "",
  eventDate: "", startTime: "18:00", endTime: "21:00", ticketPrice: "500", totalSeats: "100", image: ""
};
type EventForm = typeof emptyEvent;
type EventErrors = Partial<Record<keyof EventForm, string>>;
type FieldKey = keyof EventForm;

const labels: Record<FieldKey, string> = {
  title: "Event name", description: "Description", eventCode: "Event code", category: "Category",
  venue: "Venue", city: "City", eventDate: "Event date", startTime: "Start time",
  endTime: "End time", ticketPrice: "Ticket price", totalSeats: "Total seats", image: "Image URL"
};

export function AdminPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [overviewError, setOverviewError] = useState("");
  const [form, setForm] = useState<EventForm>(emptyEvent);
  const [editing, setEditing] = useState<string | null>(null);
  const [errors, setErrors] = useState<EventErrors>({});
  const [pendingDelete, setPendingDelete] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const notify = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get<ApiResponse<{ items: EventItem[]; pagination: { total: number; pages: number } }>>("/admin/events", { params: { page, limit: 12 } });
      setEvents(response.data.data.items);
      setTotal(response.data.data.pagination.total);
      setPages(response.data.data.pagination.pages);
    } catch (e: unknown) {
      notify("error", apiError(e, "Failed to load events."));
    }
    try {
      const response = await api.get<ApiResponse<AdminOverview>>("/admin/overview");
      setOverview(response.data.data);
      setOverviewError("");
    } catch (e: unknown) {
      const message = apiError(e, "Failed to load the admin overview.");
      setOverview(null);
      setOverviewError(message);
      notify("error", message);
    } finally { setLoading(false); }
  }, [notify, page]);

  useEffect(() => { void load(); }, [load]);

  const update = (key: FieldKey, value: string) => {
    setForm(current => ({ ...current, [key]: value }));
    setErrors(current => ({ ...current, [key]: undefined }));
  };

  const validate = () => {
    const next: EventErrors = {};
    const currentEvent = events.find(event => event._id === editing);
    for (const key of ["title", "description", "eventCode", "category", "venue", "city"] as const) {
      if (!form[key].trim()) next[key] = `Please enter ${key === "title" ? "an event name" : `the ${labels[key].toLowerCase()}`}.`;
    }
    if (!form.eventDate) next.eventDate = "Please select an event date.";
    else if (
      (!form.startTime || new Date(`${form.eventDate}T${form.startTime}:00`).getTime() <= Date.now()) &&
      !(currentEvent && form.eventDate === currentEvent.eventDate.slice(0, 10) && form.startTime === currentEvent.startTime)
    ) next.eventDate = "Choose a future date and time.";
    if (!form.startTime) next.startTime = "Please select a start time.";
    if (!form.endTime) next.endTime = "Please select an end time.";
    if (form.ticketPrice === "" || !Number.isFinite(Number(form.ticketPrice)) || Number(form.ticketPrice) <= 0) next.ticketPrice = "Enter a ticket price greater than zero.";
    if (form.totalSeats === "" || !Number.isInteger(Number(form.totalSeats)) || Number(form.totalSeats) < 1) next.totalSeats = "Enter at least 1 seat.";
    if (currentEvent && Number.isInteger(Number(form.totalSeats)) && Number(form.totalSeats) < currentEvent.totalSeats - currentEvent.availableSeats) {
      next.totalSeats = "Total seats cannot be lower than seats already booked.";
    }
    if (form.image.trim() && !/^https?:\/\/\S+$/i.test(form.image.trim())) next.image = "Enter a valid image URL beginning with http or https.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const body = {
      ...form,
      eventDate: new Date(`${form.eventDate}T${form.startTime}:00`),
      ticketPrice: Number(form.ticketPrice),
      totalSeats: Number(form.totalSeats),
      image: form.image.trim()
    };
    try {
      if (editing) {
        await api.put<ApiResponse<EventItem>>(`/events/${editing}`, body);
        notify("success", "Event Updated Successfully!");
      } else {
        await api.post<ApiResponse<EventItem>>("/events", body);
        notify("success", "Event Created Successfully!");
      }
      setForm(emptyEvent);
      setEditing(null);
      setErrors({});
      if (editing) await load();
      else setPage(1);
    } catch (e: unknown) {
      notify("error", apiError(e, editing ? "Failed to update event." : "Failed to create event."));
    } finally { setSubmitting(false); }
  };

  const edit = (event: EventItem) => {
    setEditing(event._id);
    setErrors({});
    setForm({
      title: event.title, description: event.description, eventCode: event.eventCode, category: event.category,
      venue: event.venue, city: event.city, eventDate: event.eventDate.slice(0, 10), startTime: event.startTime,
      endTime: event.endTime, ticketPrice: String(event.ticketPrice), totalSeats: String(event.totalSeats), image: event.image || ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async () => {
    if (!pendingDelete) return;
    try {
      await api.delete(`/events/${pendingDelete._id}`);
      setPendingDelete(null);
      notify("success", "Event Deleted Successfully!");
      const lastPageAfterDelete = Math.max(1, Math.ceil((total - 1) / 12));
      if (page > lastPageAfterDelete) setPage(lastPageAfterDelete);
      else await load();
    } catch (e: unknown) {
      notify("error", apiError(e, "Failed to delete event."));
    }
  };

  const field = (key: FieldKey, type = "text") => (
    <TextInput id={key} label={labels[key]} type={type} value={form[key]} error={errors[key]} onChange={event => update(key, event.target.value)} />
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-sm font-bold uppercase tracking-widest text-indigo-600">Evently workspace</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Admin dashboard</h1><p className="mt-2 text-slate-600">Create and manage your upcoming events.</p></div>
        <a href="#manage-events" className="secondary-button w-fit">Manage events <span className="ml-2" aria-hidden="true">↓</span></a>
      </div>
      <section className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total events" value={overview?.totalEvents} detail="Published events" />
        <StatCard label="Available events" value={overview?.availableEvents} detail="Upcoming with tickets available" />
        <StatCard label="Total bookings" value={overview?.totalBookings} detail="Confirmed and cancelled bookings" />
      </section>
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div><h2 className="text-xl font-extrabold text-slate-950">{editing ? "Edit event" : "Create an event"}</h2><p className="mt-1 text-sm text-slate-500">{editing ? "Update the event details below." : "Add the details and get your event out there."}</p></div>
          {editing && <button className="secondary-button" type="button" onClick={() => { setEditing(null); setForm(emptyEvent); setErrors({}); }}>Cancel edit</button>}
        </div>
        <form onSubmit={submit} noValidate className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          {field("title")}
          {field("eventCode")}
          {field("category")}
          {field("venue")}
          {field("city")}
          {field("eventDate", "date")}
          {field("startTime", "time")}
          {field("endTime", "time")}
          <TextInput id="ticketPrice" label={labels.ticketPrice} type="number" step="any" value={form.ticketPrice} error={errors.ticketPrice} onChange={event => update("ticketPrice", event.target.value)} />
          {field("totalSeats", "number")}
          <TextInput id="image" label={labels.image} placeholder="https://example.com/image.jpg" value={form.image} error={errors.image} onChange={event => update("image", event.target.value)} />
          <div className="sm:col-span-2">
            <FormField id="description" label={labels.description} error={errors.description}>
              <textarea id="description" aria-invalid={Boolean(errors.description)} className={`form-input mt-1.5 min-h-28 w-full resize-y rounded-xl border bg-white px-3.5 py-3 text-sm ${errors.description ? "border-rose-400" : "border-slate-200"}`} value={form.description} onChange={event => update("description", event.target.value)} />
            </FormField>
          </div>
          <div className="pt-2 sm:col-span-2"><button className="primary-button w-full sm:w-auto" disabled={submitting} type="submit">{submitting ? "Saving…" : editing ? "Save changes" : "Create event"}</button></div>
        </form>
      </section>
      <section id="manage-events" className="mt-10">
        <div className="mb-5 flex items-center justify-between gap-3"><div><h2 className="text-2xl font-extrabold text-slate-950">Manage events</h2><p className="mt-1 text-sm text-slate-500">{total} {total === 1 ? "event" : "events"}</p></div><button className="secondary-button" type="button" onClick={() => void load()}>Refresh</button></div>
        {loading && <div className="skeleton h-32 rounded-2xl" />}
        {!loading && events.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">No upcoming events to manage yet. Create your first event above.</div>}
        <div className="grid gap-4 lg:grid-cols-2">
          {!loading && events.map(event => (
            <article key={event._id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
              <div className="h-20 w-full shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-indigo-400 to-violet-600 sm:w-24">
                {event.image && <img src={event.image} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-extrabold text-slate-950">{event.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{formatEventDate(event.eventDate)} · {event.city}</p>
                <p className="mt-1 text-sm text-slate-500">{event.availableSeats} / {event.totalSeats} available <span className="px-1">·</span> {formatRupees(event.ticketPrice)}</p>
              </div>
              <div className="flex gap-2 sm:shrink-0">
                <button className="secondary-button flex-1 !px-3" type="button" onClick={() => edit(event)}>Edit</button>
                <button className="min-h-11 flex-1 rounded-xl border border-rose-200 px-3 text-sm font-bold text-rose-700 transition hover:bg-rose-50 sm:flex-none" type="button" onClick={() => setPendingDelete(event)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
        {!loading && pages > 1 && <div className="mt-5 flex items-center justify-center gap-3"><button className="secondary-button" disabled={page === 1} onClick={() => setPage(current => current - 1)}>Previous</button><span className="text-sm text-slate-600">Page {page} of {pages}</span><button className="secondary-button" disabled={page === pages} onClick={() => setPage(current => current + 1)}>Next</button></div>}
      </section>
      <section className="mt-10">
        <div className="mb-5"><h2 className="text-2xl font-extrabold text-slate-950">Recent bookings</h2><p className="mt-1 text-sm text-slate-500">The latest bookings across your events.</p></div>
        {overviewError && <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800"><span>{overviewError} </span><button className="font-bold underline" onClick={() => void load()}>Try again</button></div>}
        {overview && overview.recentBookings.length === 0 && !loading && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">No bookings yet. They’ll appear here when guests book an event.</div>}
        {overview && overview.recentBookings.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="hidden grid-cols-[1.4fr_1fr_.7fr_.8fr_.8fr] gap-4 border-b border-slate-100 bg-slate-50 px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-500 md:grid"><span>Guest</span><span>Event</span><span>Tickets</span><span>Total</span><span>Status</span></div>
            <div className="divide-y divide-slate-100">
              {overview.recentBookings.map(booking => (
                <article key={booking._id} className="grid gap-2 px-5 py-4 md:grid-cols-[1.4fr_1fr_.7fr_.8fr_.8fr] md:items-center md:gap-4">
                  <div className="min-w-0"><p className="truncate text-sm font-bold text-slate-900">{booking.user?.name || "Guest"}</p><p className="truncate text-xs text-slate-500">{booking.user?.email || "Account unavailable"}</p></div>
                  <p className="truncate text-sm text-slate-700">{booking.eventTitleSnapshot}</p>
                  <p className="text-sm text-slate-600">{booking.numberOfTickets} ticket(s)</p>
                  <p className="text-sm font-bold text-slate-900">{formatRupees(booking.totalPrice)}</p>
                  <span className={`w-fit rounded-full px-2.5 py-1 text-xs font-bold ${booking.status === "CONFIRMED" ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{booking.status}</span>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
      {pendingDelete && <Modal title="Delete this event?" onClose={() => setPendingDelete(null)} footer={<><button className="secondary-button" onClick={() => setPendingDelete(null)}>Keep event</button><button className="primary-button !bg-rose-600 hover:!bg-rose-700" onClick={() => void remove()}>Delete event</button></>}>
        <p className="text-sm leading-6 text-slate-600">“{pendingDelete.title}” will be removed from the event listing. This action cannot be undone.</p>
      </Modal>}
    </main>
  );
}

function StatCard({ label, value, detail }: { label: string; value?: number; detail: string }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm font-semibold text-slate-500">{label}</p><p className="mt-2 text-3xl font-extrabold text-slate-950">{value ?? "—"}</p><p className="mt-1 text-xs text-slate-500">{detail}</p></div>;
}

function apiError(error: unknown, fallback: string) {
  if (typeof error === "object" && error && "response" in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) return response.data.message;
  }
  return fallback;
}
