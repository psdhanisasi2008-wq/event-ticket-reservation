import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { events } from '../data/events';

export default function UserDashboardPage() {
  const { user } = useAuth();
  const firstName = user?.name?.split(' ')[0] || 'Guest';
  return (
    <main className="page-container py-10">
      <div className="rounded-2xl bg-navy-950 px-6 py-8 text-white md:px-10"><p className="text-sm text-blue-300">Member dashboard</p><h1 className="mt-2 text-3xl font-bold">Welcome back, {firstName}</h1></div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3"><div className="card p-5"><p className="text-sm text-slate-500">Total bookings</p><p className="mt-2 text-3xl font-bold text-navy-950">0</p></div><div className="card p-5"><p className="text-sm text-slate-500">Upcoming events</p><p className="mt-2 text-3xl font-bold text-navy-950">{events.length}</p></div><div className="card p-5"><p className="text-sm text-slate-500">Quick access</p><Link to="/bookings" className="mt-3 block text-sm font-bold text-blue-700">View My Bookings</Link></div></div>
      <section className="mt-8"><div className="flex items-center justify-between"><h2 className="text-xl font-bold text-navy-950">Upcoming events</h2><Link to="/events" className="text-sm font-bold text-blue-700">Browse events</Link></div><div className="mt-5 grid gap-4 md:grid-cols-3">{events.slice(0,3).map((event)=><Link key={event.id} to={`/events/${event.id}`} className="card flex gap-4 p-4"><img src={event.image} alt="" className="h-20 w-20 rounded-lg object-cover"/><div><p className="text-xs font-bold text-blue-700">{event.date}</p><p className="mt-1 font-semibold text-navy-950">{event.name}</p></div></Link>)}</div></section>
      <section className="mt-8 card p-6"><h2 className="font-bold text-navy-950">Recent reservations</h2><div className="mt-6 rounded-lg border border-dashed border-slate-300 py-10 text-center"><p className="text-sm text-slate-500">No reservations yet.</p><Link to="/events" className="mt-3 inline-block text-sm font-bold text-blue-700">Find an event</Link></div></section>
    </main>
  );
}
