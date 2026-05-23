type ConfidenceMeterProps = {
  label: string;
  value: number;
};

export function ConfidenceMeter({ label, value }: ConfidenceMeterProps) {
  const percent = Math.max(0, Math.min(100, Math.round(value * 100)));

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{label}</p>
        <p className="text-sm font-medium text-cyan-200">{percent}%</p>
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-sky-500 transition-all" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
