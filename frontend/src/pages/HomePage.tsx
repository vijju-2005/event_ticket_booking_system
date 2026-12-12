import { Link } from "react-router-dom";

export function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-16 text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">Live experiences</p>
      <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-bold md:text-6xl">Find and book your next unforgettable event</h1>
      <p className="mx-auto mt-5 max-w-xl text-lg text-slate-600">Browse upcoming concerts, conferences, sports, and community events in one place.</p>
      <Link className="mt-8 inline-block rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white" to="/events">Explore events</Link>
    </main>
  );
}
