import { SectionPanel } from './SectionPanel';

type ChartPoint = {
  label: string;
  value: number;
};

type DashboardChartsProps = {
  predictionData: ChartPoint[];
  uploadData: ChartPoint[];
  performanceData: ChartPoint[];
  healthData: ChartPoint[];
  workflowData: ChartPoint[];
  loading?: boolean;
};

const chartColors = ['#22d3ee', '#60a5fa', '#34d399', '#f59e0b', '#f472b6'];

function ChartSkeleton() {
  return <div className="h-[260px] rounded-[1.5rem] border border-dashed border-white/10 bg-white/5/80" />;
}

function clampPercent(value: number) {
  return Math.max(0, Math.min(100, value));
}

function Bars({ data, vertical = false }: { data: ChartPoint[]; vertical?: boolean }) {
  const maxValue = Math.max(...data.map((item) => clampPercent(item.value)), 1);

  if (vertical) {
    return (
      <div className="flex h-[320px] items-end gap-4 rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5">
        {data.map((item, index) => {
          const safeValue = clampPercent(item.value);
          const height = (safeValue / maxValue) * 100;
          return (
            <div key={item.label} className="flex flex-1 flex-col items-center gap-3">
              <div className="flex h-[220px] w-full items-end rounded-3xl border border-white/10 bg-slate-900/60 p-2">
                <div
                  className="w-full rounded-2xl bg-gradient-to-t from-cyan-400 via-sky-400 to-emerald-300 shadow-[0_0_40px_rgba(34,211,238,0.25)]"
                  style={{ height: `${height}%`, minHeight: 0, opacity: 0.92 }}
                />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-white">{item.label}</p>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{Math.round(safeValue)}%</p>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5">
      {data.map((item, index) => {
        const safeValue = clampPercent(item.value);
        const width = safeValue;
        return (
          <div key={item.label}>
            <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
              <span>{item.label}</span>
              <span>{Math.round(safeValue)}%</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r transition-all"
                style={{
                  width: `${width}%`,
                  backgroundImage: `linear-gradient(90deg, ${chartColors[index % chartColors.length]}, #38bdf8)`,
                  boxShadow: '0 0 24px rgba(34, 211, 238, 0.22)',
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Sparkline({ data }: { data: ChartPoint[] }) {
  const width = 420;
  const height = 180;
  const maxValue = Math.max(...data.map((item) => clampPercent(item.value)), 1);
  const step = data.length > 1 ? width / (data.length - 1) : width;
  const points = data
    .map((item, index) => {
      const x = index * step;
      const y = height - (clampPercent(item.value) / maxValue) * (height - 20) - 10;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5">
      <div className="mb-4 flex items-center justify-between text-sm text-slate-300">
        <span>Execution flow</span>
        <span className="text-xs uppercase tracking-[0.25em] text-slate-400">workflow status</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-[320px] w-full overflow-visible">
        <defs>
          <linearGradient id="workflowGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>
        <polyline points={points} fill="none" stroke="url(#workflowGradient)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {data.map((item, index) => {
          const x = data.length > 1 ? index * step : width / 2;
          const y = height - (clampPercent(item.value) / maxValue) * (height - 20) - 10;
          return <circle key={item.label} cx={x} cy={y} r="5" fill={chartColors[index % chartColors.length]} />;
        })}
      </svg>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {data.map((item, index) => (
          <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{item.label}</p>
            <p className="mt-2 text-lg font-semibold text-white">{Math.round(clampPercent(item.value))}</p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${clampPercent(item.value)}%`,
                  backgroundImage: `linear-gradient(90deg, ${chartColors[index % chartColors.length]}, #38bdf8)`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function HealthRings({ data }: { data: ChartPoint[] }) {
  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5">
        <div className="mb-4 flex items-center justify-between text-sm text-slate-300">
          <span>System health</span>
          <span className="text-xs uppercase tracking-[0.25em] text-slate-400">resource usage</span>
        </div>
        <div className="grid grid-cols-2 gap-4 items-stretch">
          {data.map((item, index) => {
            const angle = clampPercent(item.value);
            const gradient = `conic-gradient(${chartColors[index % chartColors.length]} ${angle}%, rgba(255,255,255,0.08) 0)`;
            return (
              <div key={item.label} className="rounded-[1.5rem] border border-white/10 bg-white/5 p-4 overflow-hidden">
                <div className="mx-auto flex w-full items-center justify-center">
                  <div className="relative flex items-center justify-center w-36 h-36 sm:w-40 sm:h-40 md:w-44 md:h-44 lg:w-48 lg:h-48">
                    <div
                      className="absolute inset-0 rounded-full"
                      style={{ background: gradient, boxShadow: 'inset 0 0 24px rgba(34,211,238,0.06)' }}
                    />
                    <div className="absolute inset-[12%] rounded-full border border-white/10 bg-slate-950 flex items-center justify-center text-center">
                      <div>
                        <p className="text-sm font-medium text-white">{item.label}</p>
                        <p className="mt-1 text-xs uppercase tracking-[0.25em] text-slate-400">{Math.round(angle)}%</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5">
        <div className="mb-4 flex items-center justify-between text-sm text-slate-300">
          <span>Health mix</span>
          <span className="text-xs uppercase tracking-[0.25em] text-slate-400">distribution</span>
        </div>
        <div className="space-y-4">
          {data.map((item, index) => {
            const width = clampPercent(item.value);
            return (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
                  <span>{item.label}</span>
                  <span>{Math.round(width)}%</span>
                </div>
                <div className="h-4 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${width}%`,
                      backgroundImage: `linear-gradient(90deg, ${chartColors[index % chartColors.length]}, #38bdf8)`,
                      boxShadow: '0 0 24px rgba(34, 211, 238, 0.18)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function DashboardCharts({ predictionData, uploadData, performanceData, healthData, workflowData, loading = false }: DashboardChartsProps) {
  const visiblePredictions = predictionData;
  const visibleUploads = uploadData;
  const visiblePerformance = performanceData;
  const visibleHealth = healthData;
  const visibleWorkflow = workflowData;

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <SectionPanel eyebrow="Prediction statistics" title="Live classification balance" description="A live view of positive rate, anomaly rate, and confidence drawn from current model telemetry.">
        {loading ? <ChartSkeleton /> : <Bars data={visiblePredictions} />}
      </SectionPanel>

      <SectionPanel eyebrow="Uploaded files analytics" title="Data ingest distribution" description="Operational visibility into processed, pending, and failed file uploads.">
        {loading ? <ChartSkeleton /> : <Bars data={visibleUploads} vertical />}
      </SectionPanel>

      <SectionPanel eyebrow="Model accuracy charts" title="Performance indicators" description="Derived model quality metrics presented as a compact executive bar chart.">
        {loading ? <ChartSkeleton /> : <Bars data={visiblePerformance} />}
      </SectionPanel>

      <SectionPanel eyebrow="System health monitoring" title="Operational resource usage" description="Real-time CPU, memory, disk, and queue health for the automation layer.">
        {loading ? <ChartSkeleton /> : <HealthRings data={visibleHealth} />}
      </SectionPanel>

      <SectionPanel eyebrow="Workflow monitoring" title="Execution flow by status" description="Monitor the last workflow runs and their current status distribution.">
        {loading ? <ChartSkeleton /> : <Sparkline data={visibleWorkflow} />}
      </SectionPanel>
    </div>
  );
}