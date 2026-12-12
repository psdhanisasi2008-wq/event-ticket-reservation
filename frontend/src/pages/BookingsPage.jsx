import { useEffect, useState } from 'react';
import { getUserBookings, cancelBooking } from '../services/bookingService';
import LoadingState from '../components/LoadingState';
import ErrorMessage from '../components/ErrorMessage';
import Button from '../components/Button';

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    getUserBookings().then((response)=>setBookings(response.data.bookings || response.data || [])).catch((requestError)=>setError(requestError.response?.data?.message || 'Could not load bookings. The backend API is not currently available.')).finally(()=>setLoading(false));
  }, []);
  const cancel = async (id) => {
    setError('');
    try { await cancelBooking(id); setBookings((items)=>items.map((item)=>item.id===id ? {...item,status:'cancelled'} : item)); }
    catch (requestError) { setError(requestError.response?.data?.message || 'Could not cancel this booking.'); }
  };
  if (loading) return <LoadingState label="Loading bookings..." />;
  return (
    <main className="page-container py-10"><div><p className="text-sm font-bold uppercase tracking-wider text-blue-700">Reservations</p><h1 className="mt-2 text-3xl font-bold text-navy-950">My bookings</h1></div><div className="mt-6"><ErrorMessage message={error}/></div>{bookings.length ? <div className="mt-6 space-y-4">{bookings.map((booking)=><article key={booking.id||booking._id} className="card flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-bold uppercase text-slate-400">Booking reference</p><p className="mt-1 font-bold text-navy-950">{booking.reference||'Pending'}</p><p className="mt-2 text-sm text-slate-500">{booking.eventName||'Event'} · {booking.quantity||1} ticket(s)</p></div><div className="flex items-center gap-3"><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold capitalize text-slate-600">{booking.status||'confirmed'}</span>{booking.status!=='cancelled'&&<Button variant="danger" onClick={()=>cancel(booking.id||booking._id)} className="px-4 py-2">Cancel</Button>}</div></article>)}</div> : <div className="mt-6 card py-16 text-center"><h2 className="font-bold text-navy-950">No bookings found</h2><p className="mt-2 text-sm text-slate-500">Your confirmed and cancelled reservations will appear here.</p></div>}</main>
  );
}
