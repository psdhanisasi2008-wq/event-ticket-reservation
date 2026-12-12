import { categories } from '../data/events';

export default function CategoryFilter({ value, onChange }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Event categories">
      {categories.map((category) => (
        <button key={category} type="button" onClick={() => onChange(category)}
          className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${value === category ? 'bg-navy-900 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-300'}`}>
          {category}
        </button>
      ))}
    </div>
  );
}
