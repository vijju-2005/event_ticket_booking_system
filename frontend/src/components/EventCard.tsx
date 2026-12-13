import { Link } from "react-router-dom";
import type { EventItem } from "../types";
import { formatEventDate, formatRupees } from "../utils/format";

export function EventCard({ event }: { event: EventItem }) {
  const soldOut = event.availableSeats < 1;
  return (
    <article className="event-card group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-indigo-500 to-violet-700 sm:h-52">
        {event.image
          ? <img className="h-full w-full object-cover transition duration-500 group-hover:scale-105" src={event.image} alt="" loading="lazy" />
          : <div className="flex h-full items-center justify-center bg-gradient-to-br from-indigo-500 via-violet-600 to-fuchsia-600 text-6xl font-black text-white/80" aria-hidden="true">{event.title.slice(0, 1).toUpperCase()}</div>}
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-800 shadow-sm">{event.category}</span>
        <span className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold ${soldOut ? "bg-slate-900/90 text-white" : "bg-emerald-50 text-emerald-800"}`}>
          {soldOut ? "Sold out" : `${event.availableSeats} left`}
        </span>
      </div>
      <div className="p-5">
        <p className="text-sm font-semibold text-slate-500">{formatEventDate(event.eventDate)} <span className="px-1 text-slate-300">·</span> {event.startTime}</p>
        <h2 className="mt-2 line-clamp-1 text-lg font-extrabold text-slate-950">{event.title}</h2>
        <p className="mt-1 truncate text-sm text-slate-600">{event.city} · {event.venue}</p>
        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <div><p className="text-xs text-slate-500">Starting at</p><span className="text-lg font-extrabold text-slate-950">{formatRupees(event.ticketPrice)}</span></div>
          <Link className="inline-flex min-h-10 items-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-indigo-700" to={`/events/${event._id}`}>
            View event <span className="ml-1.5" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
