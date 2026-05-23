import { getToken } from './tokenStorage';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';

export type AIInsightResponse = {
  cached: boolean;
  model_name: string;
  cache_key: string;
  summary: string;
  key_points: string[];
  tags: string[];
  recommendations: string[];
  operational_insights: string[];
  sentiment_label: string;
  sentiment_score: number;
  sentiment_explanation: string;
};

export type AIInsightRequest = {
  text: string;
  context?: string | null;
  document_title?: string | null;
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
    throw new Error((payload as { detail?: string }).detail ?? 'AI insights request failed');
  }

  return payload;
}

export function getAiInsights(payload: AIInsightRequest): Promise<AIInsightResponse> {
  return requestJson<AIInsightResponse>('/ai/insights', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
