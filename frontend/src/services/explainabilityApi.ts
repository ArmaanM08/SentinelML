import { getToken } from './tokenStorage';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';

export type ExplainRequest = {
  prediction_id?: number | null;
  features?: Record<string, number>;
  context?: string | null;
};

export type ExplainResponse = {
  prediction_id: number | null;
  method: string;
  prediction: string;
  confidence: number;
  explanation: string;
  feature_importance: Record<string, number>;
  feature_breakdown: Array<{
    feature: string;
    label: string;
    importance: number;
    direction: string;
    impact: string;
  }>;
  confidence_label: string;
  confidence_score: number;
  top_positive_features: string[];
  top_negative_features: string[];
  cached: boolean;
  explanation_log_id: number | null;
  narrative: string;
};

export type ExplanationLog = {
  id: number;
  prediction_id: number | null;
  method: string;
  explanation_text: string;
  confidence_score: number;
  feature_importance: Record<string, unknown>;
  created_at: string;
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
    throw new Error((payload as { detail?: string }).detail ?? 'Explainability request failed');
  }
  return payload;
}

export function explainPrediction(payload: ExplainRequest): Promise<ExplainResponse> {
  return requestJson<ExplainResponse>('/explainability', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getExplanationLogs(): Promise<ExplanationLog[]> {
  return requestJson<ExplanationLog[]>('/explainability/logs');
}
