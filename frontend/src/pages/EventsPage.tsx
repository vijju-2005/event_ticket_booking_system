import { useEffect, useState } from "react";
import { api, type ApiResponse } from "../api";
import { EventCard } from "../components/EventCard";
import type { EventItem } from "../types";

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const [date, setDate] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get<ApiResponse<{ items: EventItem[]; pagination: { pages: number } }>>("/events", {
      params: { search, category, city, date, page, limit: 12 }
    }).then((response) => {
      if (!active) return;
      setEvents(response.data.data.items);
      setPages(response.data.data.pagination.pages);
      setError("");
    }).catch((e) => setError(e.response?.data?.message || "Failed to load events"))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [search, category, city, date, page]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold">Discover events</h1>
      <div className="my-6 grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-4">
        <input aria-label="Search events" className="rounded border px-3 py-2" placeholder="Search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <input aria-label="Category" className="rounded border px-3 py-2" placeholder="Category" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} />
        <input aria-label="City" className="rounded border px-3 py-2" placeholder="City" value={city} onChange={(e) => { setCity(e.target.value); setPage(1); }} />
        <input aria-label="Date" className="rounded border px-3 py-2" type="date" value={date} onChange={(e) => { setDate(e.target.value); setPage(1); }} />
      </div>
      {loading && <p className="py-12 text-center">Loading events...</p>}
      {error && <p role="alert" className="rounded bg-red-50 p-4 text-red-700">{error}</p>}
      {!loading && !error && events.length === 0 && <p className="py-12 text-center text-slate-600">No upcoming events found.</p>}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {!loading && events.map((event) => <EventCard key={event._id} event={event} />)}
      </div>
      {pages > 1 && (
        <div className="mt-8 flex justify-center gap-2">
          <button className="rounded border px-3 py-2 disabled:opacity-50" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="px-3 py-2">Page {page} of {pages}</span>
          <button className="rounded border px-3 py-2 disabled:opacity-50" disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </main>
  );
}
