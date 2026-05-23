import { getToken } from './tokenStorage';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';

export type PredictionRequest = {
  features: {
    feature_a: number;
    feature_b: number;
    feature_c: number;
  };
};

export type PredictionResponse = {
  prediction: string;
  confidence: number;
  anomaly_label: string;
  anomaly_score: number;
  model_version: string;
  metadata: {
    record_id: number;
    feature_count: number;
    analytics: Record<string, number>;
  };
};

export type PredictionMetrics = {
  total_predictions: number;
  positive_rate: number;
  average_confidence: number;
  anomaly_rate: number;
};

export type RetrainResponse = {
  classifier_path: string;
  anomaly_path: string;
  rows_trained: number;
  accuracy: number;
  roc_auc: number;
  confusion_matrix: number[][];
  classification_report: Record<string, unknown>;
  summary: Record<string, unknown>;
};

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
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
    throw new Error((payload as { detail?: string }).detail ?? 'Prediction request failed');
  }
  return payload;
}

export function predict(features: PredictionRequest['features']): Promise<PredictionResponse> {
  return apiRequest<PredictionResponse>('/predictions', {
    method: 'POST',
    body: JSON.stringify({ features }),
  });
}

export function getPredictionMetrics(): Promise<PredictionMetrics> {
  return apiRequest<PredictionMetrics>('/predictions/metrics');
}

export function retrainModel(datasetPath?: string): Promise<RetrainResponse> {
  return apiRequest<RetrainResponse>('/predictions/retrain', {
    method: 'POST',
    body: JSON.stringify({ dataset_path: datasetPath ?? null }),
  });
}
