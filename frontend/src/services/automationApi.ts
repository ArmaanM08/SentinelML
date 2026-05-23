import { getToken } from './tokenStorage';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';

export type AutomationStatus = {
  status: string;
  cpu_percent: number;
  memory_percent: number;
  disk_percent: number;
  open_alerts: number;
  queued_jobs: number;
  recent_reports: number;
  workflows_last_24h: number;
};

export type WorkflowHistoryItem = {
  id: number;
  workflow_name: string;
  step_name: string;
  status: string;
  run_id: string;
  details: Record<string, unknown>;
  duration_seconds: number;
  created_at: string;
};

export type AlertItem = {
  id: number;
  alert_type: string;
  title: string;
  message: string;
  severity: string;
  threshold_value: number;
  observed_value: number;
  status: string;
  created_at: string;
};

export type ReportItem = {
  id: number;
  report_type: string;
  title: string;
  file_path: string;
  summary: Record<string, unknown>;
  generated_at: string;
};

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const payload = (await response.json()) as T & { detail?: string };
  if (!response.ok) {
    throw new Error((payload as { detail?: string }).detail ?? 'Automation request failed');
  }
  return payload;
}

export function getAutomationStatus(): Promise<AutomationStatus> {
  return requestJson<AutomationStatus>('/automation/status');
}

export function getWorkflowHistory(): Promise<WorkflowHistoryItem[]> {
  return requestJson<WorkflowHistoryItem[]>('/automation/history');
}

export function getAlerts(): Promise<AlertItem[]> {
  return requestJson<AlertItem[]>('/automation/alerts');
}

export function getAutomationReports(): Promise<ReportItem[]> {
  return requestJson<ReportItem[]>('/automation/reports');
}

export function triggerRetraining(): Promise<{ task_id: string; status: string }> {
  return requestJson('/automation/retrain', { method: 'POST' });
}

export function triggerMonitoring(): Promise<{ task_id: string; status: string }> {
  return requestJson('/automation/monitor', { method: 'POST' });
}

export function triggerAlertCheck(): Promise<{ task_id: string; status: string }> {
  return requestJson('/automation/alerts/check', { method: 'POST' });
}

export function triggerReportGeneration(): Promise<{ task_id: string; status: string }> {
  return requestJson('/automation/reports', { method: 'POST' });
}
