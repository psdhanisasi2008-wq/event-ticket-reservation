import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import EventCard from '../components/EventCard';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import { events } from '../data/events';

export default function EventsPage() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('search') || '');
  const category = params.get('category') || 'All';
  const filtered = useMemo(() => events.filter((event) => (category === 'All' || event.category === category) && (`${event.name} ${event.venue} ${event.city}`.toLowerCase().includes(query.toLowerCase()))), [category, query]);
  const setCategory = (value) => {
    const next = new URLSearchParams(params);
    if (value === 'All') next.delete('category');
    else next.set('category', value);
    setParams(next);
  };

  return (
    <main className="page-container py-12">
      <div className="max-w-2xl"><p className="text-sm font-bold uppercase tracking-wider text-blue-700">Upcoming events</p><h1 className="mt-2 text-4xl font-bold text-navy-950">Explore events</h1><p className="mt-3 text-slate-500">Find experiences across music, culture, conferences, sports and more.</p></div>
      <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center"><div className="flex-1"><SearchBar value={query} onChange={setQuery} /></div><CategoryFilter value={category} onChange={setCategory} /></div>
      {filtered.length ? <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{filtered.map((event) => <EventCard key={event.id} event={event} />)}</div> :
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 py-16 text-center"><h2 className="font-bold text-navy-950">No events found</h2><p className="mt-2 text-sm text-slate-500">Try a different search or category.</p></div>}
    </main>
  );
}
