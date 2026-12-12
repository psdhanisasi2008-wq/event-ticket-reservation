import { Link } from 'react-router-dom';
export default function NotFoundPage() {
  return <main className="page-container flex min-h-[60vh] flex-col items-center justify-center text-center"><p className="text-sm font-bold text-blue-700">404</p><h1 className="mt-3 text-4xl font-bold text-navy-950">Page not found</h1><p className="mt-3 text-slate-500">The page you requested does not exist or has moved.</p><Link to="/" className="mt-6 rounded-lg bg-navy-900 px-5 py-3 text-sm font-semibold text-white">Return home</Link></main>;
}
