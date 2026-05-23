import { Link, useLocation } from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';

type NavItem = {
  label: string;
  to: string;
  description: string;
};

const navigation: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', description: 'Overview' },
  { label: 'Predictions', to: '/predictions', description: 'Inference' },
  { label: 'Uploads', to: '/uploads', description: 'Data ingest' },
  { label: 'Explainability', to: '/explainability', description: 'SHAP insights' },
  { label: 'Automation', to: '/automation', description: 'Jobs and alerts' },
];

export function AppSidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <aside className="border-b border-white/10 bg-slate-950/70 px-4 py-5 backdrop-blur-xl lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-80 lg:flex-col lg:border-b-0 lg:border-r lg:px-6">
      <div className="flex items-center justify-between gap-4 lg:block">
        <div>
          <p className="text-[0.65rem] uppercase tracking-[0.45em] text-cyan-300/75">SentinelML</p>
          <h1 className="mt-2 text-2xl font-semibold text-white">Enterprise Analytics</h1>
          <p className="mt-2 max-w-xs text-sm text-slate-400">Modern AI operations, model health, and executive insights in one command center.</p>
        </div>
        <div className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300 lg:mt-6 lg:inline-flex">
          {user?.email}
        </div>
      </div>

      <nav className="mt-6 flex gap-3 overflow-x-auto pb-2 lg:mt-8 lg:flex-col lg:gap-2 lg:overflow-visible lg:pb-0">
        {navigation.map((item) => {
          const active = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`group flex min-w-[12rem] flex-col rounded-2xl border px-4 py-3 transition ${active ? 'border-cyan-300/30 bg-cyan-300/10 text-white shadow-[0_12px_40px_rgba(34,211,238,0.18)]' : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:bg-white/10'}`}
            >
              <span className="text-sm font-medium">{item.label}</span>
              <span className="mt-1 text-xs uppercase tracking-[0.25em] text-inherit/60">{item.description}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-4 lg:mt-auto">
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Workspace</p>
        <p className="mt-2 text-sm text-slate-200">Responsive dark-mode shell with chart-first analytics and service status visibility.</p>
      </div>

      <button
        type="button"
        onClick={logout}
        className="mt-4 rounded-full border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white transition hover:border-cyan-300/30 hover:bg-cyan-300/10 lg:mt-6"
      >
        Logout
      </button>
    </aside>
  );
}