import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-auto bg-navy-950 text-slate-300">
      <div className="page-container grid gap-8 py-12 md:grid-cols-4">
        <div><div className="flex items-center gap-3 text-white"><span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-700 text-xs font-bold">ET</span><span className="font-bold">Eventora</span></div><p className="mt-4 max-w-xs text-sm leading-6">Discover memorable events and reserve tickets with confidence.</p></div>
        <div><h3 className="font-semibold text-white">Explore</h3><div className="mt-4 flex flex-col gap-3 text-sm"><Link to="/events">Upcoming events</Link><Link to="/events">Categories</Link></div></div>
        <div><h3 className="font-semibold text-white">Account</h3><div className="mt-4 flex flex-col gap-3 text-sm"><Link to="/login">Log in</Link><Link to="/register">Create account</Link><Link to="/bookings">My bookings</Link></div></div>
        <div><h3 className="font-semibold text-white">Support</h3><p className="mt-4 text-sm leading-6">Reservation support and booking assistance are available for every event.</p></div>
      </div>
      <div className="border-t border-white/10"><div className="page-container py-5 text-xs text-slate-400">Copyright 2027 Eventora. All rights reserved.</div></div>
    </footer>
  );
}
