import { Link } from "react-router-dom";
import type { EventItem } from "../types";

export function EventCard({ event }: { event: EventItem }) {
  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="h-40 bg-gradient-to-br from-indigo-500 to-violet-700">
        {event.image && <img className="h-full w-full object-cover" src={event.image} alt="" />}
      </div>
      <div className="p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">{event.category}</p>
        <h2 className="mt-1 text-xl font-bold">{event.title}</h2>
        <p className="mt-2 text-sm text-slate-600">{event.city} · {event.venue}</p>
        <p className="mt-1 text-sm text-slate-600">{new Date(event.eventDate).toLocaleDateString()} · {event.startTime}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="font-bold">₹{event.ticketPrice}</span>
          <Link className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700" to={`/events/${event._id}`}>
            View event
          </Link>
        </div>
      </div>
    </article>
  );
}
