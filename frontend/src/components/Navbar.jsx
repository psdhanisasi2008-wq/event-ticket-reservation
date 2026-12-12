import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const navClass = ({ isActive }) => `text-sm font-semibold transition ${isActive ? 'text-blue-700' : 'text-slate-600 hover:text-navy-900'}`;

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { token, user, logout } = useAuth();
  const links = (
    <>
      <NavLink to="/" className={navClass} onClick={() => setOpen(false)}>Home</NavLink>
      <NavLink to="/events" className={navClass} onClick={() => setOpen(false)}>Events</NavLink>
      {token && <NavLink to="/dashboard" className={navClass} onClick={() => setOpen(false)}>Dashboard</NavLink>}
      {token && <NavLink to="/bookings" className={navClass} onClick={() => setOpen(false)}>My Bookings</NavLink>}
      {user?.role === 'admin' && <NavLink to="/admin" className={navClass} onClick={() => setOpen(false)}>Admin</NavLink>}
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="page-container flex h-20 items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-navy-900 text-sm font-bold text-white">ET</span>
          <span className="text-lg font-bold text-navy-950">Event<span className="text-blue-700">ora</span></span>
        </Link>
        <nav className="hidden items-center gap-7 lg:flex">{links}</nav>
        <div className="hidden items-center gap-3 lg:flex">
          {token ? <button type="button" onClick={logout} className="text-sm font-semibold text-slate-600 hover:text-navy-900">Log out</button> :
            <><Link to="/login" className="text-sm font-semibold text-slate-700">Log in</Link><Link to="/register" className="rounded-lg bg-navy-900 px-5 py-3 text-sm font-semibold text-white hover:bg-navy-800">Register</Link></>}
        </div>
        <button type="button" aria-label="Toggle navigation" aria-expanded={open} onClick={() => setOpen(!open)} className="rounded-lg border border-slate-200 p-2 lg:hidden">
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
      </div>
      {open && <nav className="flex flex-col gap-5 border-t border-slate-100 px-6 py-5 lg:hidden">{links}{token ? <button onClick={logout} className="text-left text-sm font-semibold">Log out</button> : <><Link to="/login">Log in</Link><Link to="/register">Register</Link></>}</nav>}
    </header>
  );
}
