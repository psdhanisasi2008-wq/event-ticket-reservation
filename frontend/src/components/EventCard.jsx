import { Link } from 'react-router-dom';
import Button from './Button';

const formatDate = (date) => new Intl.DateTimeFormat('en-IN', { day:'numeric', month:'short', year:'numeric' }).format(new Date(`${date}T00:00:00`));

export default function EventCard({ event }) {
  return (
    <article className="card group overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-48 overflow-hidden">
        <img src={event.image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-bold text-navy-900 shadow">{event.category}</span>
      </div>
      <div className="p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-700">{formatDate(event.date)} · {event.time}</p>
        <h3 className="mt-2 text-lg font-bold text-slate-900">{event.name}</h3>
        <p className="mt-2 text-sm text-slate-500">{event.venue}, {event.city}</p>
        <div className="mt-5 flex items-center justify-between">
          <p className="text-sm text-slate-500">From <span className="text-lg font-bold text-slate-900">₹{event.price.toLocaleString('en-IN')}</span></p>
          <Link to={`/events/${event.id}`}><Button variant="secondary" className="px-4 py-2">View Details</Button></Link>
        </div>
      </div>
    </article>
  );
}
