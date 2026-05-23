import { getToken, setStoredUser, setToken, type StoredUser } from './tokenStorage';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';

export type AuthResponse = {
  access_token: string;
  token_type: string;
  user: StoredUser;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  email: string;
  username: string;
  password: string;
};

async function authRequest<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = (await response.json()) as T & { detail?: string };
  if (!response.ok) {
    throw new Error((data as { detail?: string }).detail ?? 'Authentication request failed');
  }

  return data;
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const result = await authRequest<AuthResponse>('/auth/login', payload);
  setToken(result.access_token);
  setStoredUser(result.user);
  return result;
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const result = await authRequest<AuthResponse>('/auth/register', payload);
  setToken(result.access_token);
  setStoredUser(result.user);
  return result;
}

export async function fetchCurrentUser(): Promise<StoredUser | null> {
  const token = getToken();
  if (!token) {
    return null;
  }

  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    return null;
  }

  return response.json() as Promise<StoredUser>;
}
