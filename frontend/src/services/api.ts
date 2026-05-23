const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';

export type HealthResponse = {
  status: string;
  service: string;
};

export async function getHealth(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE_URL}/health`);
  if (!response.ok) {
    throw new Error('Failed to load health status');
  }
  return response.json() as Promise<HealthResponse>;
}
