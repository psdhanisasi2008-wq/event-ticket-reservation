import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { events } from '../data/events';
import { createReservation } from '../services/bookingService';
import Button from '../components/Button';
import ErrorMessage from '../components/ErrorMessage';

export default function EventDetailsPage() {
  const { id } = useParams();
  const event = events.find((item) => item.id === id);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  if (!event) return <main className="page-container py-20 text-center"><h1 className="text-3xl font-bold text-navy-950">Event not found</h1><Link to="/events" className="mt-4 inline-block text-blue-700">Browse events</Link></main>;
  const reserve = async () => {
    setError('');
    setLoading(true);
    try { await createReservation(event.id, quantity); }
    catch (requestError) { setError(requestError.response?.data?.message || 'Reservation could not be submitted. Please connect to the API and try again.'); }
    finally { setLoading(false); }
  };
  const date = new Intl.DateTimeFormat('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' }).format(new Date(`${event.date}T00:00:00`));

  return (
    <main>
      <div className="h-72 md:h-[420px]"><img src={event.image} alt="" className="h-full w-full object-cover" /></div>
      <div className="page-container grid gap-8 py-10 lg:grid-cols-[1fr_340px]">
        <article><p className="text-sm font-bold uppercase tracking-wider text-blue-700">{event.category}</p><h1 className="mt-3 text-4xl font-bold text-navy-950">{event.name}</h1><div className="mt-6 grid gap-4 border-y border-slate-200 py-5 text-sm sm:grid-cols-3"><div><p className="text-slate-400">Date and time</p><p className="mt-1 font-semibold text-slate-800">{date}<br />{event.time}</p></div><div><p className="text-slate-400">Venue</p><p className="mt-1 font-semibold text-slate-800">{event.venue}<br />{event.city}</p></div><div><p className="text-slate-400">Tickets available</p><p className="mt-1 font-semibold text-slate-800">{event.availableTickets}</p></div></div><h2 className="mt-8 text-xl font-bold text-navy-950">About this event</h2><p className="mt-3 max-w-3xl leading-7 text-slate-600">{event.description}</p></article>
        <aside className="card h-fit p-6 lg:sticky lg:top-28"><p className="text-sm text-slate-500">Ticket price</p><p className="mt-1 text-3xl font-bold text-navy-950">₹{event.price.toLocaleString('en-IN')}</p><label className="mt-6 block text-sm font-semibold text-slate-700">Ticket quantity<select className="field mt-2" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))}>{[1,2,3,4,5,6].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'ticket' : 'tickets'}</option>)}</select></label><div className="mt-5 flex justify-between border-t border-slate-100 pt-5"><span className="text-sm text-slate-500">Total</span><span className="font-bold text-navy-950">₹{(event.price * quantity).toLocaleString('en-IN')}</span></div><div className="mt-5"><ErrorMessage message={error}/></div><Button className="mt-5 w-full" onClick={reserve} disabled={loading}>{loading ? 'Submitting...' : 'Reserve Tickets'}</Button></aside>
      </div>
    </main>
  );
}
