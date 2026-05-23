import type { ReactNode } from 'react';

type DashboardShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

export function DashboardShell({ title, subtitle, children }: DashboardShellProps) {
  return (
    <div className="px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
      <header className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-[0_18px_80px_rgba(8,15,29,0.35)] backdrop-blur-xl sm:p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-[0.65rem] uppercase tracking-[0.45em] text-cyan-300/75">{subtitle}</p>
            <h2 className="mt-2 text-3xl font-semibold text-white sm:text-4xl">{title}</h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">Executive-grade analytics for predictions, uploads, model performance, system health, AI recommendations, and workflow monitoring.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
            <span className="rounded-full border border-white/10 bg-slate-950/60 px-4 py-2 text-xs uppercase tracking-[0.3em] text-slate-300">Dark mode ready</span>
            <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-4 py-2 text-xs uppercase tracking-[0.3em] text-emerald-100">Real time panels</span>
            <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-xs uppercase tracking-[0.3em] text-cyan-100">Recharts UI</span>
          </div>
        </div>
      </header>

      <div className="mt-6">{children}</div>
    </div>
  );
}
