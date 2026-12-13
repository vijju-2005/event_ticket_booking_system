import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { api, type ApiResponse } from "../api";
import { EventCard } from "../components/EventCard";
import type { EventItem } from "../types";

export function HomePage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventError, setEventError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    api.get<ApiResponse<{ items: EventItem[] }>>("/events", { params: { limit: 3 } })
      .then(({ data }) => { if (active) { setEvents(data.data.items.slice(0, 3)); setEventError(""); } })
      .catch((error: unknown) => {
        if (active) {
          setEvents([]);
          const response = typeof error === "object" && error && "response" in error
            ? (error as { response?: { data?: { message?: string } } }).response : undefined;
          setEventError(response?.data?.message || "Featured events couldn’t be loaded.");
        }
      });
    return () => { active = false; };
  }, [retry]);

  return (
    <main>
      <section className="overflow-hidden bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:py-24">
          <div className="relative z-10">
            <p className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3.5 py-2 text-xs font-bold uppercase tracking-[.14em] text-indigo-700">
              <span className="h-2 w-2 rounded-full bg-indigo-600" /> Find your next moment
            </p>
            <h1 className="mt-6 max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Make plans worth <span className="text-indigo-600">looking forward to.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
              Discover the concerts, conversations and experiences happening around you. Your next great story starts here.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link className="primary-button" to="/events">Explore events <span className="ml-2" aria-hidden="true">→</span></Link>
              <Link className="secondary-button" to="/register">Create an account</Link>
            </div>
            <div className="mt-9 flex items-center gap-3 text-sm text-slate-500">
              <span className="flex -space-x-2" aria-hidden="true">
                <span className="h-8 w-8 rounded-full border-2 border-white bg-amber-200" />
                <span className="h-8 w-8 rounded-full border-2 border-white bg-indigo-200" />
                <span className="h-8 w-8 rounded-full border-2 border-white bg-emerald-200" />
              </span>
              <span>Good times are better shared.</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-indigo-100 via-violet-50 to-amber-50 blur-2xl" />
            <div className="relative grid grid-cols-2 gap-3 sm:gap-4">
              <div className="mt-10 flex min-h-48 items-end rounded-3xl bg-gradient-to-br from-violet-500 to-indigo-800 p-5 text-white sm:min-h-64 sm:p-7">
                <div><p className="text-xs font-bold uppercase tracking-widest text-indigo-100">Live music</p><p className="mt-2 text-xl font-extrabold sm:text-2xl">Feel every beat.</p></div>
              </div>
              <div className="flex min-h-48 items-end rounded-3xl bg-gradient-to-br from-orange-300 to-rose-500 p-5 text-white sm:min-h-64 sm:p-7">
                <div><p className="text-xs font-bold uppercase tracking-widest text-rose-50">New ideas</p><p className="mt-2 text-xl font-extrabold sm:text-2xl">Meet minds.</p></div>
              </div>
              <div className="col-span-2 flex min-h-36 items-center justify-between gap-4 rounded-3xl bg-slate-950 p-5 text-white sm:min-h-40 sm:px-8">
                <div><p className="text-xs font-bold uppercase tracking-widest text-slate-400">Out of office</p><p className="mt-2 text-xl font-extrabold sm:text-2xl">Find your kind of fun.</p></div>
                <span className="text-4xl text-indigo-300" aria-hidden="true">✦</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      {eventError && <div role="alert" className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8"><div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"><span>{eventError} </span><button className="font-bold underline" onClick={() => setRetry(value => value + 1)}>Try again</button></div></div>}
      {events.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div><p className="text-sm font-bold uppercase tracking-widest text-indigo-600">Coming up</p><h2 className="mt-2 text-2xl font-extrabold text-slate-950 sm:text-3xl">Find your next favorite</h2></div>
            <Link className="hidden text-sm font-bold text-indigo-700 hover:text-indigo-900 sm:inline" to="/events">See all events <span aria-hidden="true">→</span></Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{events.map(event => <EventCard key={event._id} event={event} />)}</div>
          <Link className="secondary-button mt-5 w-full sm:hidden" to="/events">See all events</Link>
        </section>
      )}
    </main>
  );
}
