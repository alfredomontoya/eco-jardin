import { ApiError, apiRequest } from '@/lib/api';
import type { AuthSession } from '@/types';

export async function fetchAuthSession(): Promise<AuthSession | null> {
  try {
    const { data } = await apiRequest<AuthSession>('/v1/auth/me');
    return data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export async function loginRequest(email: string, password: string): Promise<AuthSession> {
  const { data } = await apiRequest<AuthSession>('/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  return data;
}

export async function logoutRequest(): Promise<void> {
  await apiRequest<null>('/v1/auth/logout', { method: 'POST' });
}
