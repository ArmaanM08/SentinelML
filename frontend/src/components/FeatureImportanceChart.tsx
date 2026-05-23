type FeatureImportanceChartProps = {
  data: Array<{ label: string; value: number }>;
};

export function FeatureImportanceChart({ data }: FeatureImportanceChartProps) {
  const maxValue = Math.max(...data.map((item) => Math.abs(item.value)), 1);

  return (
    <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur">
      <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Feature Importance</p>
      <div className="mt-5 space-y-4">
        {data.map((item) => {
          const width = Math.round((Math.abs(item.value) / maxValue) * 100);
          const isPositive = item.value >= 0;
          return (
            <div key={item.label}>
              <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
                <span>{item.label}</span>
                <span className={isPositive ? 'text-emerald-300' : 'text-rose-300'}>{item.value.toFixed(3)}</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-all ${isPositive ? 'bg-gradient-to-r from-emerald-400 to-cyan-400' : 'bg-gradient-to-r from-rose-400 to-orange-400'}`}
                  style={{ width: `${width}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
