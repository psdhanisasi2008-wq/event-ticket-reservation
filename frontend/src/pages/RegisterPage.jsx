import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../services/authService';
import Button from '../components/Button';
import ErrorMessage from '../components/ErrorMessage';

export default function RegisterPage() {
  const [form, setForm] = useState({ name:'', email:'', password:'', confirmPassword:'' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (form.name.trim().length < 2) nextErrors.name = 'Enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.';
    if (form.password.length < 8) nextErrors.password = 'Use at least 8 characters.';
    if (form.password !== form.confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.';
    setErrors(nextErrors); setServerError('');
    if (Object.keys(nextErrors).length) return;
    setLoading(true);
    try { await register({ name:form.name, email:form.email, password:form.password }); navigate('/login', { state:{registered:true} }); }
    catch (error) { setServerError(error.response?.data?.message || 'Unable to create account. The backend API is not currently available.'); }
    finally { setLoading(false); }
  };
  return (
    <main className="grid min-h-[calc(100vh-80px)] lg:grid-cols-2">
      <div className="hidden bg-navy-950 lg:block"><img className="h-full w-full object-cover opacity-55" src="https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=1200&q=80" alt="" /></div>
      <div className="flex items-center justify-center px-6 py-12"><form onSubmit={submit} noValidate className="w-full max-w-md"><p className="text-sm font-bold uppercase tracking-wider text-blue-700">Join Eventora</p><h1 className="mt-2 text-3xl font-bold text-navy-950">Create your account</h1><div className="mt-8 space-y-4">{[['name','Full name','text'],['email','Email address','email'],['password','Password','password'],['confirmPassword','Confirm password','password']].map(([key,label,type]) => <div key={key}><label className="mb-2 block text-sm font-semibold">{label}</label><input className="field" type={type} value={form[key]} onChange={(e)=>setForm({...form,[key]:e.target.value})}/><p className="mt-1 text-xs text-red-600">{errors[key]}</p></div>)}</div><div className="mt-5"><ErrorMessage message={serverError}/></div><Button type="submit" className="mt-5 w-full" disabled={loading}>{loading?'Creating account...':'Create account'}</Button><p className="mt-6 text-center text-sm text-slate-500">Already have an account? <Link className="font-bold text-blue-700" to="/login">Log in</Link></p></form></div>
    </main>
  );
}
