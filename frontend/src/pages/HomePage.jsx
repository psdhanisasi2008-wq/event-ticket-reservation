import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import EventCard from '../components/EventCard';
import SearchBar from '../components/SearchBar';
import { categories, events } from '../data/events';

export default function HomePage() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const submit = (event) => { event.preventDefault(); navigate(`/events${query ? `?search=${encodeURIComponent(query)}` : ''}`); };

  return (
    <>
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,20,38,.98)_0%,rgba(7,20,38,.82)_55%,rgba(7,20,38,.35)_100%)]" />
        <img className="absolute right-0 h-full w-[58%] object-cover opacity-55" src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1600&q=85" alt="" />
        <div className="page-container relative py-20 md:py-28">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.22em] text-blue-300">Live experiences, thoughtfully curated</p>
            <h1 className="mt-5 text-4xl font-bold leading-tight md:text-6xl">Find your next unforgettable event.</h1>
            <p className="mt-5 max-w-xl text-lg text-slate-200">Concerts, conferences, festivals, sports and more. Choose an event and reserve your tickets in minutes.</p>
            <form onSubmit={submit} className="mt-8 max-w-xl rounded-xl bg-white p-2 shadow-2xl"><SearchBar value={query} onChange={setQuery} placeholder="Search events, artists or venues" /></form>
          </div>
        </div>
      </section>
      <section className="page-container py-16">
        <div className="mb-8 flex items-end justify-between"><div><p className="text-sm font-bold uppercase tracking-wider text-blue-700">Browse by interest</p><h2 className="mt-2 text-3xl font-bold text-navy-950">Explore categories</h2></div></div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {categories.slice(1).map((category, index) => <Link key={category} to={`/events?category=${category}`} className="card flex min-h-28 flex-col justify-end p-5 transition hover:border-blue-300 hover:-translate-y-1"><span className="text-xs font-bold text-blue-700">0{index + 1}</span><span className="mt-2 font-bold text-navy-950">{category}</span></Link>)}
        </div>
      </section>
      <section className="bg-slate-100 py-16"><div className="page-container"><div className="mb-8 flex items-end justify-between"><div><p className="text-sm font-bold uppercase tracking-wider text-blue-700">Popular now</p><h2 className="mt-2 text-3xl font-bold text-navy-950">Featured events</h2></div><Link to="/events" className="hidden text-sm font-bold text-blue-700 sm:block">View all events</Link></div><div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{events.slice(0, 3).map((event) => <EventCard key={event.id} event={event} />)}</div></div></section>
      <section className="page-container py-16"><p className="text-center text-sm font-bold uppercase tracking-wider text-blue-700">Simple reservation</p><h2 className="mx-auto mt-2 max-w-xl text-center text-3xl font-bold text-navy-950">Three steps to your next experience</h2><div className="mt-10 grid gap-6 md:grid-cols-3">{[['01','Discover','Search and compare events across categories and locations.'],['02','Reserve','Select ticket quantity and confirm without an online payment.'],['03','Attend','Keep your booking reference and present your ticket information.']].map(([number,title,text]) => <div key={number} className="border-l-2 border-blue-200 pl-5"><span className="text-sm font-bold text-blue-700">{number}</span><h3 className="mt-3 font-bold text-navy-950">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></div>)}</div></section>
    </>
  );
}
