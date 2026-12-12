import { useState } from 'react';
import { events as initialEvents } from '../data/events';
import { createEvent, updateEvent, deleteEvent } from '../services/eventService';
import Button from '../components/Button';
import ErrorMessage from '../components/ErrorMessage';

const empty = { name:'', category:'Music', date:'', time:'', venue:'', city:'', price:'', availableTickets:'', image:'' };
export default function EventManagementPage() {
  const [events, setEvents] = useState(initialEvents);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setError('');
    if (!form.name || !form.date || !form.venue || !form.price) { setError('Name, date, venue and price are required.'); return; }
    try {
      if (editingId) { await updateEvent(editingId, form); setEvents((items)=>items.map((item)=>item.id===editingId?{...item,...form,price:Number(form.price),availableTickets:Number(form.availableTickets)}:item)); }
      else { await createEvent(form); setEvents((items)=>[{...form,id:String(Date.now()),price:Number(form.price),availableTickets:Number(form.availableTickets),description:'New event'},...items]); }
      setForm(empty); setEditingId(null);
    } catch (requestError) { setError(requestError.response?.data?.message || 'The event API is not currently available.'); }
  };
  const edit = (event) => { setEditingId(event.id); setForm({...event,price:String(event.price),availableTickets:String(event.availableTickets)}); window.scrollTo({top:0,behavior:'smooth'}); };
  const remove = async (id) => {
    setError('');
    try { await deleteEvent(id); setEvents((items)=>items.filter((item)=>item.id!==id)); }
    catch (requestError) { setError(requestError.response?.data?.message || 'The event API is not currently available.'); }
  };
  return (
    <main className="page-container py-10"><h1 className="text-3xl font-bold text-navy-950">Event management</h1><form onSubmit={submit} className="mt-6 card grid gap-4 p-5 md:grid-cols-2 lg:grid-cols-3"><div className="lg:col-span-3"><h2 className="font-bold text-navy-950">{editingId?'Edit event':'Create event'}</h2></div>{[['name','Event name','text'],['date','Date','date'],['time','Time','text'],['venue','Venue','text'],['city','City','text'],['price','Ticket price','number'],['availableTickets','Available tickets','number'],['image','Image URL','url']].map(([key,label,type])=> <label key={key} className="text-sm font-semibold">{label}<input className="field mt-2" type={type} value={form[key]||''} onChange={(e)=>setForm({...form,[key]:e.target.value})}/></label>)}<label className="text-sm font-semibold">Category<select className="field mt-2" value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})}>{['Music','Conference','Food','Sports','Comedy','Arts'].map((category)=><option key={category}>{category}</option>)}</select></label><div className="lg:col-span-3 flex gap-3"><Button type="submit">{editingId?'Save changes':'Create event'}</Button>{editingId&&<Button type="button" variant="secondary" onClick={()=>{setEditingId(null);setForm(empty);}}>Cancel edit</Button>}</div><div className="lg:col-span-3"><ErrorMessage message={error}/></div></form><section className="mt-8 card overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b border-slate-100 bg-slate-50 text-slate-500"><tr><th className="px-5 py-4">Event</th><th className="px-5 py-4">Date</th><th className="px-5 py-4">Venue</th><th className="px-5 py-4">Price</th><th className="px-5 py-4">Availability</th><th className="px-5 py-4">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{events.map((event)=><tr key={event.id}><td className="px-5 py-4 font-semibold text-navy-950">{event.name}</td><td className="px-5 py-4">{event.date}</td><td className="px-5 py-4">{event.venue}</td><td className="px-5 py-4">₹{event.price}</td><td className="px-5 py-4">{event.availableTickets}</td><td className="px-5 py-4"><div className="flex gap-2"><button type="button" onClick={()=>edit(event)} className="font-bold text-blue-700">Edit</button><button type="button" onClick={()=>remove(event.id)} className="font-bold text-red-600">Delete</button></div></td></tr>)}</tbody></table></div></section></main>
  );
}
