import { apiClient } from './apiClient';
import type { ExamAttempt, ExamPackage, Question, UserPackage } from '../types';

type AttemptData = { attempt: ExamAttempt; questions: Question[]; serverNow: number };
export const packageClient = {
  list: async () => (await apiClient.get<{ data: ExamPackage[] }>('/packages')).data,
  adminList: async () => (await apiClient.get<{ data: ExamPackage[] }>('/admin/packages')).data,
  create: async (input: ExamPackage) => (await apiClient.post<{ data: ExamPackage }>('/admin/packages', input)).data,
  update: async (id: string, input: ExamPackage) => (await apiClient.put<{ data: ExamPackage }>(`/admin/packages/${id}`, input)).data,
  delete: (id: string) => apiClient.delete(`/admin/packages/${id}`),
};
export const examClient = {
  list: async () => (await apiClient.get<{ data: ExamAttempt[] }>('/exam/attempts')).data,
  active: async (packageId: string) => (await apiClient.get<{ data: AttemptData | null }>(`/exam/attempts/active?packageId=${encodeURIComponent(packageId)}`)).data,
  get: async (id: string) => (await apiClient.get<{ data: AttemptData }>(`/exam/attempts/${id}`)).data,
  start: async (packageId: string, mode: 'exam' | 'study') => (await apiClient.post<{ data: AttemptData }>('/exam/attempts', { packageId, mode })).data,
  answer: (id: string, questionId: string, optionId: string) => apiClient.put(`/exam/attempts/${id}/answers/${questionId}`, { optionId }),
  flag: (id: string, questionId: string, flagged: boolean) => apiClient.put(`/exam/attempts/${id}/flags/${questionId}`, { flagged }),
  submit: async (id: string) => (await apiClient.post<{ data: AttemptData }>(`/exam/attempts/${id}/submit`, {})).data,
  owned: async () => (await apiClient.get<{ data: UserPackage[] }>('/exam/packages')).data,
  purchase: async (id: string) => (await apiClient.post<{ data: UserPackage }>(`/exam/packages/${id}/purchase`, {})).data,
};
