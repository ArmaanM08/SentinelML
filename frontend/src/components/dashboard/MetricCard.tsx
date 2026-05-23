type MetricCardProps = {
  title: string;
  value: string;
  detail: string;
  trend?: string;
  tone?: 'default' | 'good' | 'warning' | 'critical' | 'info';
};

const toneClasses = {
  default: 'border-white/10 bg-white/5 text-slate-100',
  good: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-100',
  warning: 'border-amber-400/20 bg-amber-400/10 text-amber-100',
  critical: 'border-rose-400/20 bg-rose-400/10 text-rose-100',
  info: 'border-cyan-400/20 bg-cyan-400/10 text-cyan-100',
};

export function MetricCard({ title, value, detail, trend, tone = 'default' }: MetricCardProps) {
  return (
    <article className={`rounded-[1.75rem] border p-5 shadow-[0_16px_60px_rgba(8,15,29,0.32)] backdrop-blur-xl ${toneClasses[tone]}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[0.65rem] uppercase tracking-[0.4em] text-white/55">{title}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
        </div>
        {trend ? <span className="rounded-full border border-white/10 bg-black/15 px-3 py-1 text-xs text-white/80">{trend}</span> : null}
      </div>
      <p className="mt-4 text-sm leading-6 text-white/75">{detail}</p>
    </article>
  );
}
