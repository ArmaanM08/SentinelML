import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await register({ email, username, password });
      navigate('/uploads', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#050814] px-6 text-white">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-glow backdrop-blur">
        <p className="text-xs uppercase tracking-[0.35em] text-cyan-200/80">SentinelML</p>
        <h1 className="mt-3 text-3xl font-semibold">Create account</h1>
        <div className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm text-slate-300">Email</span>
            <input className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-cyan-300" value={email} onChange={(event) => setEmail(event.target.value)} type="email" />
          </label>
          <label className="block">
            <span className="text-sm text-slate-300">Username</span>
            <input className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-cyan-300" value={username} onChange={(event) => setUsername(event.target.value)} type="text" />
          </label>
          <label className="block">
            <span className="text-sm text-slate-300">Password</span>
            <input className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-cyan-300" value={password} onChange={(event) => setPassword(event.target.value)} type="password" />
          </label>
        </div>
        {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}
        <button disabled={isSubmitting} className="mt-6 w-full rounded-full bg-cyan-400 px-4 py-3 font-medium text-slate-950 disabled:opacity-60">
          {isSubmitting ? 'Creating account...' : 'Register'}
        </button>
        <p className="mt-4 text-sm text-slate-300">
          Already registered? <Link className="text-cyan-300 underline" to="/login">Sign in</Link>
        </p>
      </form>
    </main>
  );
}
