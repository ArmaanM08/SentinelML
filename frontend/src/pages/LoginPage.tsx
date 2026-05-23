import { FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await login({ email, password });
      const destination = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? '/uploads';
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#050814] px-6 text-white">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-glow backdrop-blur">
        <p className="text-xs uppercase tracking-[0.35em] text-cyan-200/80">SentinelML</p>
        <h1 className="mt-3 text-3xl font-semibold">Sign in</h1>
        <div className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm text-slate-300">Email</span>
            <input className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-cyan-300" value={email} onChange={(event) => setEmail(event.target.value)} type="email" />
          </label>
          <label className="block">
            <span className="text-sm text-slate-300">Password</span>
            <input className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-cyan-300" value={password} onChange={(event) => setPassword(event.target.value)} type="password" />
          </label>
        </div>
        {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}
        <button disabled={isSubmitting} className="mt-6 w-full rounded-full bg-cyan-400 px-4 py-3 font-medium text-slate-950 disabled:opacity-60">
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </button>
        <p className="mt-4 text-sm text-slate-300">
          Need an account? <Link className="text-cyan-300 underline" to="/register">Register</Link>
        </p>
      </form>
    </main>
  );
}
