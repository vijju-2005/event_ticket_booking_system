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
  const [retry, setRetry] = useState(0);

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
    }).catch((e) => { if (active) setError(e.response?.data?.message || "Failed to load events"); })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [search, category, city, date, page, retry]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">Make it a date</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Discover events</h1>
        <p className="mt-2 text-slate-600">Find something you’ll be glad you went to.</p>
      </div>
      <div className="mb-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <input aria-label="Search events" className="form-input w-full rounded-xl border px-3.5 py-3 text-sm" placeholder="Search events" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <input aria-label="Category" className="form-input w-full rounded-xl border px-3.5 py-3 text-sm" placeholder="Category" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} />
        <input aria-label="City" className="form-input w-full rounded-xl border px-3.5 py-3 text-sm" placeholder="City" value={city} onChange={(e) => { setCity(e.target.value); setPage(1); }} />
        <input aria-label="Date" className="form-input w-full rounded-xl border px-3.5 py-3 text-sm" type="date" value={date} onChange={(e) => { setDate(e.target.value); setPage(1); }} />
      </div>
      {loading && <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading events">{Array.from({ length: 6 }, (_, index) => <div key={index} className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="skeleton h-48" /><div className="space-y-3 p-5"><div className="skeleton h-3 w-1/3" /><div className="skeleton h-5 w-4/5" /><div className="skeleton h-4 w-2/3" /></div></div>)}</div>}
      {error && <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-800"><p className="font-bold">We couldn’t load events right now.</p><p className="mt-1 text-sm">{error}</p><button className="mt-3 rounded-lg bg-white px-4 py-2 text-sm font-bold text-rose-800 shadow-sm" onClick={() => setRetry(value => value + 1)}>Try again</button></div>}
      {!loading && !error && events.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center"><p className="text-3xl" aria-hidden="true">✦</p><h2 className="mt-3 text-lg font-bold text-slate-900">No events match just yet</h2><p className="mt-1 text-sm text-slate-600">Try adjusting your filters to find more events.</p></div>}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {!loading && events.map((event) => <EventCard key={event._id} event={event} />)}
      </div>
      {pages > 1 && (
        <div className="mt-8 flex justify-center gap-2">
          <button className="rounded border px-3 py-2 disabled:opacity-50" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="px-3 py-2">Page {page} of {pages}</span>
          <button className="rounded border px-3 py-2 disabled:opacity-50" disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
      </div>
    </main>
  );
}
