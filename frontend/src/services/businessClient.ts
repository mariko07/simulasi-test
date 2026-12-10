import { apiClient } from './apiClient';
import type { AppState } from './store';
import type { Article, LeadPartner, Order, TopUpPlan, UserProfile } from '../types';

type MemberData = Pick<AppState, 'orders' | 'ledgers' | 'userPackages' | 'attempts' | 'tickets'>;
type AdminData = Pick<AppState, 'users' | 'orders' | 'ledgers' | 'userPackages' | 'attempts' | 'articles' | 'leads' | 'tickets' | 'pointCorrections'> & { verifiedQuestionCount: number; signupBonusPoints: number };
export const businessClient = {
  memberData: async () => (await apiClient.get<{ data: MemberData }>('/member/data')).data,
  adminData: async () => (await apiClient.get<{ data: AdminData }>('/admin/business/data')).data,
  plans: async () => (await apiClient.get<{ data: TopUpPlan[] }>('/payment/plans')).data,
  publicPlans: async () => (await apiClient.get<{ data: TopUpPlan[] }>('/top-up-plans')).data,
  createOrder: async (planId: string, paymentMethod: string, idempotencyKey: string) => (await apiClient.post<{ data: Order }>('/payment/orders', { planId, paymentMethod, idempotencyKey })).data,
  simulateOrder: async (id: string, status: 'paid' | 'failed' | 'expired') => (await apiClient.post<{ data: Order }>(`/payment/orders/${id}/simulate`, { status })).data,
  adminSimulateOrder: (id: string, status: 'paid' | 'failed' | 'expired') => apiClient.post(`/admin/business/orders/${id}/simulate`, { status }),
  updateProfile: async (name: string, phone: string) => (await apiClient.put<{ data: UserProfile }>('/member/profile', { name, phone })).data,
  createTicket: (subject: string, message: string) => apiClient.post('/member/tickets', { subject, message }),
  updateMemberStatus: (id: string, status: 'active' | 'suspended') => apiClient.put(`/admin/business/members/${id}/status`, { status }),
  correctPoints: (input: { userId: string; pointsDelta: number; reason: string; reference: string }) => apiClient.post('/admin/business/corrections', input),
  publicArticles: async () => (await apiClient.get<{ data: Article[] }>('/articles')).data,
  leaderboard: async () => (await apiClient.get<{ data: { rank: number; name: string; package: string; score: number; time: string; userId: string }[] }>('/member/leaderboard')).data,
  createArticle: (input: Article) => apiClient.post('/admin/business/articles', input),
  updateArticle: (id: string, input: Article) => apiClient.put(`/admin/business/articles/${id}`, input),
  createLead: (input: Omit<LeadPartner, 'id' | 'createdAt' | 'status'>) => apiClient.post('/leads', input),
  updateLeadStatus: (id: string, status: LeadPartner['status']) => apiClient.put(`/admin/business/leads/${id}/status`, { status }),
};
