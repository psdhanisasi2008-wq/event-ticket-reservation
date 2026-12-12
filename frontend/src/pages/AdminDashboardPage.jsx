import { Link } from 'react-router-dom';
import { events } from '../data/events';

export default function AdminDashboardPage() {
  const stats = [['Total events',events.length],['Total bookings','24'],['Registered users','128'],['Available tickets','2,080']];
  return (
    <main className="page-container py-10"><div className="flex items-end justify-between"><div><p className="text-sm font-bold uppercase tracking-wider text-blue-700">Administration</p><h1 className="mt-2 text-3xl font-bold text-navy-950">Admin dashboard</h1></div><Link to="/admin/events" className="rounded-lg bg-navy-900 px-5 py-3 text-sm font-semibold text-white">Manage events</Link></div><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{stats.map(([label,value])=> <div key={label} className="card p-5"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold text-navy-950">{value}</p></div>)}</div><section className="mt-8 card overflow-hidden"><div className="border-b border-slate-100 p-5"><h2 className="font-bold text-navy-950">Recent bookings</h2></div><div className="divide-y divide-slate-100">{[['EV-84721','Aarav Mehta','The Midnight Symphony','Confirmed'],['EV-84720','Sana Kapoor','Design Futures 2027','Confirmed'],['EV-84719','Rohan Nair','Coastal Food Festival','Cancelled']].map(([ref,name,event,status])=> <div key={ref} className="grid gap-2 px-5 py-4 text-sm sm:grid-cols-4"><span className="font-bold text-navy-950">{ref}</span><span>{name}</span><span>{event}</span><span className="text-slate-500">{status}</span></div>)}</div></section></main>
  );
}
