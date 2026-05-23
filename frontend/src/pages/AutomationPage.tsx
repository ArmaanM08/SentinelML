import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { MonitorCard } from '../components/MonitorCard';
import { useAuth } from '../context/AuthContext';
import { getAlerts, getAutomationReports, getAutomationStatus, getWorkflowHistory, triggerAlertCheck, triggerMonitoring, triggerReportGeneration, triggerRetraining, type AlertItem, type AutomationStatus, type ReportItem, type WorkflowHistoryItem } from '../services/automationApi';

export function AutomationPage() {
  const { user, logout } = useAuth();
  const [status, setStatus] = useState<AutomationStatus | null>(null);
  const [history, setHistory] = useState<WorkflowHistoryItem[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshAll = async () => {
    try {
      const [statusData, historyData, alertsData, reportsData] = await Promise.all([
        getAutomationStatus(),
        getWorkflowHistory(),
        getAlerts(),
        getAutomationReports(),
      ]);
      setStatus(statusData);
      setHistory(historyData);
      setAlerts(alertsData);
      setReports(reportsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load automation state');
    }
  };

  useEffect(() => {
    void refreshAll();
  }, []);

  const runAction = async (action: () => Promise<unknown>) => {
    setLoading(true);
    setError(null);
    try {
      await action();
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Automation action failed');
    } finally {
      setLoading(false);
    }
  };

  const tone = useMemo(() => {
    if (!status) return 'default';
    if (status.status === 'healthy') return 'good';
    if (status.status === 'degraded') return 'warning';
    return 'critical';
  }, [status]);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_30%),linear-gradient(180deg,_#081120_0%,_#050814_100%)] px-6 py-8 text-slate-100 lg:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="flex flex-col gap-4 rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-cyan-300/80">SentinelML Automation</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">Self-Runnning Automation Dashboard</h1>
            <p className="mt-2 text-sm text-slate-300">Signed in as {user?.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <Link className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm" to="/predictions">Predictions</Link>
            <button onClick={logout} className="rounded-full bg-cyan-400 px-4 py-2 text-sm font-medium text-slate-950">Logout</button>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-4">
          <MonitorCard title="System Status" value={status?.status ?? 'loading'} detail="Automation engine health" tone={tone as 'default' | 'good' | 'warning' | 'critical'} />
          <MonitorCard title="CPU / Memory" value={`${Math.round(status?.cpu_percent ?? 0)}% / ${Math.round(status?.memory_percent ?? 0)}%`} detail="Current system utilization" />
          <MonitorCard title="Queue Depth" value={String(status?.queued_jobs ?? 0)} detail="Celery jobs waiting or running" />
          <MonitorCard title="Open Alerts" value={String(status?.open_alerts ?? 0)} detail="Threshold events awaiting action" />
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/80">Workflow History</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Recent automation runs</h2>
              </div>
              <button disabled={loading} onClick={() => void runAction(triggerRetraining)} className="rounded-full bg-cyan-400 px-4 py-2 text-sm font-medium text-slate-950 disabled:opacity-60">Retrain</button>
              <button disabled={loading} onClick={() => void runAction(triggerReportGeneration)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white disabled:opacity-60">Generate report</button>
              <button disabled={loading} onClick={() => void runAction(triggerMonitoring)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white disabled:opacity-60">Monitor</button>
            </div>
            <div className="mt-6 grid gap-3">
              {history.map((item) => (
                <article key={item.id} className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-white">{item.workflow_name} • {item.step_name}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.3em] text-slate-400">{item.run_id}</p>
                    </div>
                    <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs uppercase tracking-[0.3em] text-cyan-100">{item.status}</span>
                  </div>
                  <p className="mt-3 text-sm text-slate-300">Duration: {item.duration_seconds.toFixed(1)}s</p>
                </article>
              ))}
              {!history.length ? <p className="text-sm text-slate-400">No workflow history yet.</p> : null}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/80">Alert Center</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Threshold events</h2>
                </div>
                <button disabled={loading} onClick={() => void runAction(triggerAlertCheck)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white disabled:opacity-60">Check alerts</button>
              </div>
              <div className="mt-4 grid gap-3">
                {alerts.map((alert) => (
                  <article key={alert.id} className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-white">{alert.title}</p>
                      <span className="rounded-full border border-rose-300/20 bg-rose-300/10 px-3 py-1 text-xs uppercase tracking-[0.3em] text-rose-100">{alert.severity}</span>
                    </div>
                    <p className="mt-2 text-sm text-slate-300">{alert.message}</p>
                    <p className="mt-2 text-xs uppercase tracking-[0.3em] text-slate-500">Observed {alert.observed_value.toFixed(2)} vs threshold {alert.threshold_value.toFixed(2)}</p>
                  </article>
                ))}
                {!alerts.length ? <p className="text-sm text-slate-400">No active alerts.</p> : null}
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/80">System Monitoring Panel</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Reports and diagnostics</h2>
                </div>
                <button disabled={loading} onClick={() => void refreshAll()} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white disabled:opacity-60">Refresh</button>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <MonitorCard title="Reports" value={String(status?.recent_reports ?? 0)} detail="Generated automation artifacts" />
                <MonitorCard title="Workflows 24h" value={String(status?.workflows_last_24h ?? 0)} detail="Completed automation workflows" />
              </div>
              <div className="mt-4 grid gap-3">
                {reports.map((report) => (
                  <article key={report.id} className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
                    <p className="text-sm font-medium text-white">{report.title}</p>
                    <p className="mt-1 text-sm text-slate-300">{report.file_path}</p>
                  </article>
                ))}
                {!reports.length ? <p className="text-sm text-slate-400">No reports generated yet.</p> : null}
              </div>
            </div>
          </div>
        </section>

        {error ? <p className="rounded-2xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-100">{error}</p> : null}
      </div>
    </main>
  );
}
