import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { login } from '../services/authService';
import useAuth from '../hooks/useAuth';
import Button from '../components/Button';
import ErrorMessage from '../components/ErrorMessage';

export default function LoginPage() {
  const [form, setForm] = useState({ email:'', password:'' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.';
    if (!form.password) nextErrors.password = 'Password is required.';
    setErrors(nextErrors); setServerError('');
    if (Object.keys(nextErrors).length) return;
    setLoading(true);
    try {
      const response = await login(form);
      loginSuccess(response.data.token, response.data.user);
      navigate(location.state?.from || '/dashboard', { replace:true });
    } catch (error) {
      setServerError(error.response?.data?.message || 'Unable to log in. The backend API is not currently available.');
    } finally { setLoading(false); }
  };
  return (
    <main className="grid min-h-[calc(100vh-80px)] lg:grid-cols-2">
      <div className="hidden bg-navy-950 lg:block"><img className="h-full w-full object-cover opacity-55" src="https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1200&q=80" alt="" /></div>
      <div className="flex items-center justify-center px-6 py-12"><form onSubmit={submit} noValidate className="w-full max-w-md"><p className="text-sm font-bold uppercase tracking-wider text-blue-700">Welcome back</p><h1 className="mt-2 text-3xl font-bold text-navy-950">Log in to your account</h1><div className="mt-8 space-y-5"><div><label className="mb-2 block text-sm font-semibold">Email address</label><input className="field" type="email" value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} /><p className="mt-1 text-xs text-red-600">{errors.email}</p></div><div><label className="mb-2 block text-sm font-semibold">Password</label><input className="field" type="password" value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} /><p className="mt-1 text-xs text-red-600">{errors.password}</p></div></div><div className="mt-5"><ErrorMessage message={serverError}/></div><Button type="submit" className="mt-5 w-full" disabled={loading}>{loading?'Logging in...':'Log in'}</Button><p className="mt-6 text-center text-sm text-slate-500">New to Eventora? <Link className="font-bold text-blue-700" to="/register">Create an account</Link></p></form></div>
    </main>
  );
}
