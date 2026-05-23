type StatusCardProps = {
  label: string;
  value: string;
  tone?: 'default' | 'success' | 'warning' | 'danger';
};

const toneClasses = {
  default: 'border-white/10 bg-white/5 text-slate-200',
  success: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-100',
  warning: 'border-amber-400/20 bg-amber-400/10 text-amber-100',
  danger: 'border-rose-400/20 bg-rose-400/10 text-rose-100',
};

export function StatusCard({ label, value, tone = 'default' }: StatusCardProps) {
  return (
    <div className={`rounded-2xl border p-4 ${toneClasses[tone]}`}>
      <p className="text-xs uppercase tracking-[0.3em] text-white/60">{label}</p>
      <p className="mt-2 text-sm font-medium">{value}</p>
    </div>
  );
}
