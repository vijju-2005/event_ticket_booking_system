import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"}`;
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8" aria-label="Main navigation">
        <Link to="/" className="flex items-center gap-2.5 text-xl font-black tracking-tight text-slate-950" onClick={() => setMenuOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-lg text-white">e</span>
          evently
        </Link>
        <button type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 md:hidden" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          <span className="text-xl" aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
        </button>
        <div className={`${menuOpen ? "flex" : "hidden"} absolute left-0 right-0 top-full flex-col gap-1 border-b border-slate-200 bg-white p-4 shadow-lg md:static md:flex md:flex-row md:items-center md:border-0 md:bg-transparent md:p-0 md:shadow-none`}>
          <NavLink className={linkClass} to="/events" onClick={() => setMenuOpen(false)}>Explore events</NavLink>
          {user ? (
            <>
              <NavLink className={linkClass} to="/bookings" onClick={() => setMenuOpen(false)}>My bookings</NavLink>
              {user.role === "ADMIN" && <NavLink className={linkClass} to="/admin" onClick={() => setMenuOpen(false)}>Dashboard</NavLink>}
              <button className="mt-1 rounded-xl px-3 py-2 text-left text-sm font-semibold text-slate-600 hover:bg-slate-100 md:mt-0" onClick={() => { logout(); setMenuOpen(false); }} type="button">Log out</button>
            </>
          ) : (
            <>
              <NavLink className={linkClass} to="/login" onClick={() => setMenuOpen(false)}>Log in</NavLink>
              <Link className="mt-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-center text-sm font-bold text-white transition hover:bg-indigo-700 md:mt-0" to="/register" onClick={() => setMenuOpen(false)}>Get started</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
