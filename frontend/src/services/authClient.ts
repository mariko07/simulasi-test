import { apiClient } from './apiClient';
import type { UserProfile } from '../types';

type AuthResponse = { data: { user: UserProfile } };

export const authClient = {
  register: (input: { name: string; email: string; password: string; phone?: string }) => apiClient.post<AuthResponse>('/auth/register', input),
  login: (input: { email: string; password: string }) => apiClient.post<AuthResponse>('/auth/login', input),
  config: () => apiClient.get<{ data: { googleClientId: string | null } }>('/auth/config'),
  google: (credential: string) => apiClient.post<{ data: { user: UserProfile; created: boolean } }>('/auth/google', { credential }),
  me: () => apiClient.get<AuthResponse>('/auth/me'),
  session: () => apiClient.get<{ data: { user: UserProfile | null } }>('/auth/session'),
  logout: () => apiClient.post<{ data: { success: boolean } }>('/auth/logout', {}),
  guest: () => apiClient.post<AuthResponse>('/auth/guest', {}),
  changePassword: (currentPassword: string, newPassword: string) => apiClient.post<{ data: { changed: boolean } }>('/auth/password/change', { currentPassword, newPassword }),
  forgotPassword: (email: string) => apiClient.post<{ data: { sent: boolean } }>('/auth/password/forgot', { email }),
  resetPassword: (token: string, password: string) => apiClient.post<{ data: { reset: boolean } }>('/auth/password/reset', { token, password }),
};
