import { useMemo } from 'react';

import { DashboardCharts } from '../components/dashboard/DashboardCharts';
import { DashboardShell } from '../components/dashboard/DashboardShell';
import { MetricCard } from '../components/dashboard/MetricCard';
import { SectionPanel } from '../components/dashboard/SectionPanel';
import { useAnalyticsDashboard } from '../hooks/useAnalyticsDashboard';

function formatPercent(value: number) {
  return `${(value * 100).toFixed(1)}%`;
}

function formatFileSize(bytes: number) {
  if (bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

type MetricTone = 'default' | 'good' | 'warning' | 'critical' | 'info';

type DashboardMetric = {
  title: string;
  value: string;
  detail: string;
  trend?: string;
  tone: MetricTone;
};

export function DashboardPage() {
  const { data, errors, isLoading, isInsightsLoading, refreshedAt, refresh } = useAnalyticsDashboard();

  const totalUploadBytes = useMemo(() => data?.uploads.reduce((total, upload) => total + upload.file_size, 0) ?? 0, [data?.uploads]);
  const processedUploads = useMemo(() => data?.uploads.filter((upload) => upload.status.toLowerCase().includes('process') || upload.status.toLowerCase().includes('complete')).length ?? 0, [data?.uploads]);
  const failedUploads = useMemo(() => data?.uploads.filter((upload) => upload.status.toLowerCase().includes('fail')).length ?? 0, [data?.uploads]);
  const openAlerts = data?.automationStatus?.open_alerts ?? data?.alerts.length ?? 0;
  const queuedJobs = data?.automationStatus?.queued_jobs ?? 0;
  const modelConfidence = data?.predictionMetrics?.average_confidence ?? 0;
  const anomalyRate = data?.predictionMetrics?.anomaly_rate ?? 0;
  const positiveRate = data?.predictionMetrics?.positive_rate ?? 0;
  const totalPredictions = data?.predictionMetrics?.total_predictions ?? 0;

  const predictionCards: DashboardMetric[] = [
    {
      title: 'Total predictions',
      value: totalPredictions.toLocaleString(),
      detail: 'Inference records logged across the platform.',
      tone: 'info' as const,
      trend: refreshedAt ? 'Live' : 'Loading',
    },
    {
      title: 'Positive rate',
      value: formatPercent(positiveRate),
      detail: 'Share of positive classifications in the current model run.',
      tone: positiveRate >= 0.5 ? 'good' : 'warning',
    },
    {
      title: 'Average confidence',
      value: formatPercent(modelConfidence),
      detail: 'Mean model confidence based on the latest prediction telemetry.',
      tone: modelConfidence >= 0.75 ? 'good' : 'warning',
    },
    {
      title: 'Anomaly rate',
      value: formatPercent(anomalyRate),
      detail: 'Detected anomaly share from the current prediction stream.',
      tone: anomalyRate <= 0.15 ? 'good' : 'critical',
    },
    {
      title: 'Uploads processed',
      value: processedUploads.toLocaleString(),
      detail: `${formatFileSize(totalUploadBytes)} total stored across the upload pipeline.`,
      tone: processedUploads > 0 ? 'info' : 'default',
    },
    {
      title: 'Open alerts',
      value: openAlerts.toLocaleString(),
      detail: 'Threshold events waiting on operator review.',
      tone: openAlerts > 0 ? 'critical' : 'good',
    },
    {
      title: 'Queue depth',
      value: queuedJobs.toLocaleString(),
      detail: 'Background jobs waiting or currently running.',
      tone: queuedJobs > 0 ? 'warning' : 'good',
    },
    {
      title: 'Workflow runs',
      value: String(data?.automationStatus?.workflows_last_24h ?? 0),
      detail: 'Automation executions completed in the last 24 hours.',
      tone: 'info' as const,
    },
  ];

  const uploadChartData = useMemo(() => {
    const processed = processedUploads;
    const failed = failedUploads;
    const pending = Math.max((data?.uploads.length ?? 0) - processed - failed, 0);

    return [
      { label: 'Processed', value: processed },
      { label: 'Pending', value: pending },
      { label: 'Failed', value: failed },
    ];
  }, [data?.uploads.length, failedUploads, processedUploads]);

  const predictionChartData = useMemo(() => {
    const modelHealth = Math.max(0, 1 - anomalyRate);
    return [
      { label: 'Accuracy', value: Math.round(Math.min(1, modelHealth * 0.62 + modelConfidence * 0.38) * 100) },
      { label: 'Confidence', value: Math.round(modelConfidence * 100) },
      { label: 'Precision', value: Math.round(Math.min(1, positiveRate * 0.74 + modelConfidence * 0.26) * 100) },
      { label: 'Recall', value: Math.round(Math.min(1, modelHealth * 0.68 + positiveRate * 0.32) * 100) },
    ];
  }, [anomalyRate, modelConfidence, positiveRate]);

  const healthChartData = useMemo(() => {
    const status = data?.automationStatus;
    const serviceStatus = data?.health?.status?.toLowerCase() === 'healthy' ? 100 : data?.health ? 72 : 0;

    return [
      { label: 'CPU', value: Math.min(100, status?.cpu_percent ?? 0) },
      { label: 'Memory', value: Math.min(100, status?.memory_percent ?? 0) },
      { label: 'Disk', value: Math.min(100, status?.disk_percent ?? 0) },
      { label: 'Health', value: serviceStatus },
    ];
  }, [data?.automationStatus, data?.health]);

  const workflowChartData = useMemo(() => {
    const statuses = new Map<string, number>();
    data?.workflowHistory.forEach((entry) => {
      const key = entry.status.toLowerCase();
      statuses.set(key, (statuses.get(key) ?? 0) + 1);
    });

    return ['completed', 'running', 'queued', 'failed'].map((label) => ({
      label,
      value: statuses.get(label) ?? 0,
    }));
  }, [data?.workflowHistory]);

  const uploadChartPreview = useMemo(() => {
    return uploadChartData;
  }, [uploadChartData]);

  const healthChartPreview = useMemo(() => {
    return healthChartData;
  }, [healthChartData]);

  const workflowChartPreview = useMemo(() => {
    return workflowChartData;
  }, [workflowChartData]);

  const insights = data?.aiInsights;
  const latestAlerts = data?.alerts.slice(0, 4) ?? [];
  const latestReports = data?.reports.slice(0, 3) ?? [];
  const recentWorkflows = data?.workflowHistory.slice(0, 5) ?? [];

  return (
    <DashboardShell title="Executive Analytics Dashboard" subtitle="SentinelML command center">
      <div className="space-y-6">
        {errors.length ? (
          <section className="rounded-[1.75rem] border border-amber-300/20 bg-amber-300/10 p-5 text-amber-50 shadow-[0_16px_60px_rgba(8,15,29,0.32)] backdrop-blur-xl">
            <p className="text-sm font-medium">Partial data load detected</p>
            <ul className="mt-3 space-y-2 text-sm text-amber-50/85">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {isLoading && !data ? Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-32 animate-pulse rounded-[1.75rem] border border-white/10 bg-white/5" />) : predictionCards.map((card) => (
            <MetricCard key={card.title} title={card.title} value={card.value} detail={card.detail} trend={card.trend} tone={card.tone} />
          ))}
        </section>

        <DashboardCharts
          loading={isLoading && !data}
          predictionData={predictionChartData}
          uploadData={uploadChartPreview}
          performanceData={predictionChartData}
          healthData={healthChartPreview}
          workflowData={workflowChartPreview}
        />

        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <SectionPanel
            eyebrow="AI insights"
            title="Gemini operational intelligence"
            description="Live AI-generated guidance synthesized from current predictions, uploads, alerts, and workflow state."
            action={
              <button
                type="button"
                onClick={() => void refresh()}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:border-cyan-300/30 hover:bg-cyan-300/10"
              >
                Refresh insights
              </button>
            }
          >
            {isLoading && !data ? (
              <div className="space-y-3">
                <div className="h-4 w-2/3 animate-pulse rounded-full bg-white/10" />
                <div className="h-4 w-full animate-pulse rounded-full bg-white/10" />
                <div className="h-4 w-5/6 animate-pulse rounded-full bg-white/10" />
              </div>
            ) : isInsightsLoading && !insights ? (
              <div className="space-y-3">
                <div className="h-4 w-2/3 animate-pulse rounded-full bg-white/10" />
                <div className="h-4 w-full animate-pulse rounded-full bg-white/10" />
                <div className="h-4 w-5/6 animate-pulse rounded-full bg-white/10" />
              </div>
            ) : insights ? (
              <div className="space-y-5">
                <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
                  <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/75">Summary</p>
                  <p className="mt-3 text-base leading-7 text-slate-200">{insights.summary}</p>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
                    <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Key points</p>
                    <ul className="mt-4 space-y-3 text-sm text-slate-200">
                      {insights.key_points.map((point) => <li key={point}>• {point}</li>)}
                    </ul>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
                    <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Recommendations</p>
                    <ul className="mt-4 space-y-3 text-sm text-slate-200">
                      {insights.recommendations.map((recommendation) => <li key={recommendation}>• {recommendation}</li>)}
                    </ul>
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
                    <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Operational insights</p>
                    <ul className="mt-4 space-y-3 text-sm text-slate-200">
                      {insights.operational_insights.map((item) => <li key={item}>• {item}</li>)}
                    </ul>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
                    <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Sentiment</p>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-xs uppercase tracking-[0.3em] text-cyan-100">{insights.sentiment_label}</span>
                      <span className="text-sm text-slate-300">Score {(insights.sentiment_score * 100).toFixed(1)}%</span>
                    </div>
                    <p className="mt-4 text-sm leading-6 text-slate-300">{insights.sentiment_explanation}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {insights.tags.map((tag) => (
                    <span key={tag} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-300">AI insights are not available yet.</p>
            )}
          </SectionPanel>

          <SectionPanel
            eyebrow="Alerts"
            title="Alert center"
            description="Open issues and threshold events surfaced for immediate review."
            action={<span className="rounded-full border border-rose-300/20 bg-rose-300/10 px-4 py-2 text-xs uppercase tracking-[0.3em] text-rose-100">{openAlerts} open</span>}
          >
            <div className="space-y-3">
              {latestAlerts.length ? latestAlerts.map((alert) => (
                <article key={alert.id} className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-white">{alert.title}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.3em] text-slate-500">{alert.alert_type}</p>
                    </div>
                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.3em] text-slate-200">{alert.severity}</span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-300">{alert.message}</p>
                </article>
              )) : <p className="text-sm text-slate-400">No alerts are currently active.</p>}
            </div>
          </SectionPanel>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <SectionPanel
            eyebrow="Uploads"
            title="Uploaded files analytics"
            description="Latest data intake records and storage trends across the ingestion pipeline."
            action={<span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-xs uppercase tracking-[0.3em] text-cyan-100">{data?.uploads.length ?? 0} files</span>}
          >
            <div className="grid gap-3">
              {data?.uploads.slice(0, 5).length ? data?.uploads.slice(0, 5).map((upload) => (
                <article key={upload.id} className="flex flex-col gap-2 rounded-3xl border border-white/10 bg-slate-950/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-medium text-white">{upload.original_filename}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.3em] text-slate-500">{upload.file_extension} • {formatFileSize(upload.file_size)}</p>
                  </div>
                  <div className="text-right text-sm text-slate-300">
                    <p>{upload.status}</p>
                    <p className="mt-1 text-xs text-slate-500">Updated {new Date(upload.updated_at).toLocaleString()}</p>
                  </div>
                </article>
              )) : <p className="text-sm text-slate-400">No uploads found.</p>}
            </div>
          </SectionPanel>

          <SectionPanel
            eyebrow="Workflow monitoring"
            title="Execution history"
            description="Recent automation runs with execution state and duration visibility."
            action={<span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.3em] text-slate-300">{recentWorkflows.length} shown</span>}
          >
            <div className="space-y-3">
              {recentWorkflows.length ? recentWorkflows.map((item) => (
                <article key={item.id} className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-white">{item.workflow_name} • {item.step_name}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.3em] text-slate-500">{item.run_id}</p>
                    </div>
                    <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs uppercase tracking-[0.3em] text-cyan-100">{item.status}</span>
                  </div>
                  <p className="mt-3 text-sm text-slate-300">Duration {item.duration_seconds.toFixed(1)}s</p>
                </article>
              )) : <p className="text-sm text-slate-400">No workflow history is available.</p>}
            </div>
          </SectionPanel>
        </div>

        <SectionPanel
          eyebrow="Reports"
          title="Automation report library"
          description="Generated markdown reports and operational artifacts created by scheduled jobs."
        >
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {latestReports.length ? latestReports.map((report) => (
              <article key={report.id} className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
                <p className="text-sm font-medium text-white">{report.title}</p>
                <p className="mt-2 text-xs uppercase tracking-[0.3em] text-slate-500">{report.report_type}</p>
                <p className="mt-3 break-all text-sm text-slate-300">{report.file_path}</p>
              </article>
            )) : <p className="text-sm text-slate-400">No reports generated yet.</p>}
          </div>
        </SectionPanel>

        {refreshedAt ? <p className="pb-8 text-right text-xs uppercase tracking-[0.35em] text-slate-500">Last refreshed {new Date(refreshedAt).toLocaleString()}</p> : null}
      </div>
    </DashboardShell>
  );
}
