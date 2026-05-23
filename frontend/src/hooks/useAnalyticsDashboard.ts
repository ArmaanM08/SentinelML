import { useEffect, useMemo, useState } from 'react';

import { getHealth, type HealthResponse } from '../services/api';
import { getAiInsights, type AIInsightResponse } from '../services/aiApi';
import {
  getAlerts,
  getAutomationReports,
  getAutomationStatus,
  getWorkflowHistory,
  type AlertItem,
  type AutomationStatus,
  type ReportItem,
  type WorkflowHistoryItem,
} from '../services/automationApi';
import { getExplanationLogs, type ExplanationLog } from '../services/explainabilityApi';
import { getPredictionMetrics, type PredictionMetrics } from '../services/predictionApi';
import { listUploads, type UploadListItem } from '../services/uploadApi';

type AnalyticsDashboardData = {
  predictionMetrics: PredictionMetrics | null;
  uploads: UploadListItem[];
  automationStatus: AutomationStatus | null;
  workflowHistory: WorkflowHistoryItem[];
  alerts: AlertItem[];
  reports: ReportItem[];
  explanationLogs: ExplanationLog[];
  health: HealthResponse | null;
  aiInsights: AIInsightResponse | null;
};

type AnalyticsDashboardState = {
  data: AnalyticsDashboardData | null;
  isLoading: boolean;
  isInsightsLoading: boolean;
  errors: string[];
  refreshedAt: string | null;
  refresh: () => Promise<void>;
};

function buildInsightsPayload(data: Pick<AnalyticsDashboardData, 'predictionMetrics' | 'automationStatus' | 'uploads' | 'alerts' | 'reports' | 'workflowHistory'>) {
  const metrics = data.predictionMetrics;
  const automationStatus = data.automationStatus;
  const processedUploads = data.uploads.filter((upload) => upload.status.toLowerCase().includes('process') || upload.status.toLowerCase().includes('complete')).length;
  const failedUploads = data.uploads.filter((upload) => upload.status.toLowerCase().includes('fail')).length;

  const summaryLines = [
    'SentinelML enterprise analytics context:',
    metrics ? `Predictions: ${metrics.total_predictions}, positive rate: ${(metrics.positive_rate * 100).toFixed(1)}%, average confidence: ${(metrics.average_confidence * 100).toFixed(1)}%, anomaly rate: ${(metrics.anomaly_rate * 100).toFixed(1)}%` : 'Prediction metrics are unavailable.',
    automationStatus ? `Automation status: ${automationStatus.status}, queue depth: ${automationStatus.queued_jobs}, open alerts: ${automationStatus.open_alerts}, reports: ${automationStatus.recent_reports}, workflows last 24h: ${automationStatus.workflows_last_24h}` : 'Automation status is unavailable.',
    `Uploads: ${data.uploads.length} total, ${processedUploads} processed, ${failedUploads} failed.`,
    `Alerts: ${data.alerts.length} active or historical records.`,
    `Reports: ${data.reports.length} generated artifacts.`,
    `Workflow history rows: ${data.workflowHistory.length}.`,
    'Generate concise operational insights, risk observations, and recommended next actions for an executive dashboard.',
  ];

  return {
    text: summaryLines.join('\n'),
    context: 'SentinelML Analytics Dashboard',
    document_title: 'SentinelML Platform Summary',
  };
}

export function useAnalyticsDashboard(): AnalyticsDashboardState {
  const [data, setData] = useState<AnalyticsDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isInsightsLoading, setIsInsightsLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [refreshedAt, setRefreshedAt] = useState<string | null>(null);

  const refresh = async () => {
    setIsLoading(true);
    setIsInsightsLoading(true);
    setErrors([]);

    const [metricsResult, uploadsResult, automationStatusResult, workflowHistoryResult, alertsResult, reportsResult, explanationLogsResult, healthResult] = await Promise.allSettled([
      getPredictionMetrics(),
      listUploads(),
      getAutomationStatus(),
      getWorkflowHistory(),
      getAlerts(),
      getAutomationReports(),
      getExplanationLogs(),
      getHealth(),
    ]);

    const nextErrors: string[] = [];
    const nextData: AnalyticsDashboardData = {
      predictionMetrics: metricsResult.status === 'fulfilled' ? metricsResult.value : null,
      uploads: uploadsResult.status === 'fulfilled' ? uploadsResult.value : [],
      automationStatus: automationStatusResult.status === 'fulfilled' ? automationStatusResult.value : null,
      workflowHistory: workflowHistoryResult.status === 'fulfilled' ? workflowHistoryResult.value : [],
      alerts: alertsResult.status === 'fulfilled' ? alertsResult.value : [],
      reports: reportsResult.status === 'fulfilled' ? reportsResult.value : [],
      explanationLogs: explanationLogsResult.status === 'fulfilled' ? explanationLogsResult.value : [],
      health: healthResult.status === 'fulfilled' ? healthResult.value : null,
      aiInsights: null,
    };

    [
      metricsResult,
      uploadsResult,
      automationStatusResult,
      workflowHistoryResult,
      alertsResult,
      reportsResult,
      explanationLogsResult,
      healthResult,
    ].forEach((result, index) => {
      if (result.status === 'rejected') {
        const labels = ['prediction metrics', 'uploads', 'automation status', 'workflow history', 'alerts', 'reports', 'explainability logs', 'health'];
        nextErrors.push(`Unable to load ${labels[index]}: ${result.reason instanceof Error ? result.reason.message : 'Unknown error'}`);
      }
    });

    setData(nextData);
    setErrors(nextErrors);
    setIsLoading(false);
    setRefreshedAt(new Date().toISOString());

    if (nextData.predictionMetrics && nextData.automationStatus) {
      void getAiInsights(buildInsightsPayload(nextData))
        .then((insights) => {
          setData((current) => (current ? { ...current, aiInsights: insights } : current));
        })
        .catch((error) => {
          setErrors((current) => [
            ...current,
            `AI insights unavailable: ${error instanceof Error ? error.message : 'Unknown error'}`,
          ]);
        })
        .finally(() => {
          setIsInsightsLoading(false);
        });
      return;
    }

    setIsInsightsLoading(false);
  };

  useEffect(() => {
    void refresh();
  }, []);

  return useMemo(
    () => ({ data, isLoading, isInsightsLoading, errors, refreshedAt, refresh }),
    [data, isLoading, isInsightsLoading, errors, refreshedAt],
  );
}
