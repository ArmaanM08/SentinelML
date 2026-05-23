type MonitorCardProps = {
  title: string;
  value: string;
  detail: string;
  tone?: 'default' | 'good' | 'warning' | 'critical';
};

const toneClasses = {
  default: 'border-white/10 bg-white/5 text-slate-100',
  good: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-100',
  warning: 'border-amber-400/20 bg-amber-400/10 text-amber-100',
  critical: 'border-rose-400/20 bg-rose-400/10 text-rose-100',
};

export function MonitorCard({ title, value, detail, tone = 'default' }: MonitorCardProps) {
  return (
    <article className={`rounded-2xl border p-4 shadow-glow ${toneClasses[tone]}`}>
      <p className="text-xs uppercase tracking-[0.3em] text-white/60">{title}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      <p className="mt-2 text-sm text-white/80">{detail}</p>
    </article>
  );
}
