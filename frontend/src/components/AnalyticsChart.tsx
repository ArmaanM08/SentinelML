type AnalyticsChartProps = {
  data: Array<{ label: string; value: number }>;
};

export function AnalyticsChart({ data }: AnalyticsChartProps) {
  const normalizedData = data.map((item) => ({
    ...item,
    value: Math.max(0, Math.min(1, item.value)),
  }));

  return (
    <div className="rounded-[2rem] border border-white/10 bg-white/5 p-4 shadow-glow backdrop-blur">
      <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Analytics Chart</p>
      <div className="mt-4 space-y-4">
        {normalizedData.map((item) => (
          <div key={item.label}>
            <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
              <span>{item.label}</span>
              <span>{Math.round(item.value * 100)}%</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-sky-500 transition-all"
                style={{ width: `${Math.round(item.value * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
