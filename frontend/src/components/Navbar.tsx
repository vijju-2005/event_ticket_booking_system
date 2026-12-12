import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const linkClass = "rounded px-3 py-2 text-sm font-medium hover:bg-slate-800";
  return (
    <nav className="bg-slate-900 text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-bold">Evently</Link>
        <div className="flex flex-wrap items-center gap-1">
          <NavLink className={linkClass} to="/events">Events</NavLink>
          {user ? (
            <>
              <NavLink className={linkClass} to="/bookings">My bookings</NavLink>
              {user.role === "ADMIN" && <NavLink className={linkClass} to="/admin">Admin</NavLink>}
              <button className={linkClass} onClick={logout} type="button">Logout</button>
            </>
          ) : (
            <>
              <NavLink className={linkClass} to="/login">Login</NavLink>
              <NavLink className={linkClass} to="/register">Register</NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
