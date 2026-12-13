import { apiClient, apiRequest } from './apiClient';
import type { AppState } from './store';
import type { Article, Branding, LeadPartner, Order, PaymentAccount, TopUpPlan, UserProfile } from '../types';

type MemberData = Pick<AppState, 'orders' | 'ledgers' | 'userPackages' | 'attempts' | 'tickets'>;
type AdminData = Pick<AppState, 'users' | 'orders' | 'ledgers' | 'userPackages' | 'attempts' | 'articles' | 'leads' | 'tickets' | 'pointCorrections'> & { verifiedQuestionCount: number; signupBonusPoints: number };
export type PaymentAccountInput = Omit<PaymentAccount, 'id' | 'createdAt'>;
const imageForm = (file: File) => { const form = new FormData(); form.set('file', file); return form; };
export const businessClient = {
  memberData: async () => (await apiClient.get<{ data: MemberData }>('/member/data')).data,
  adminData: async () => (await apiClient.get<{ data: AdminData }>('/admin/business/data')).data,
  plans: async () => (await apiClient.get<{ data: TopUpPlan[] }>('/payment/plans')).data,
  publicPlans: async () => (await apiClient.get<{ data: TopUpPlan[] }>('/top-up-plans')).data,
  // Manual payment
  paymentAccounts: async () => (await apiClient.get<{ data: PaymentAccount[] }>('/payment/accounts')).data,
  createOrder: async (planId: string, paymentAccountId: string, idempotencyKey: string) => (await apiClient.post<{ data: Order }>('/payment/orders', { planId, paymentAccountId, idempotencyKey })).data,
  uploadProof: async (orderId: string, file: File) => (await apiRequest<{ data: Order }>(`/payment/orders/${orderId}/proof`, { method: 'POST', body: imageForm(file) })).data,
  proofPath: (orderId: string) => `/payment/orders/${orderId}/proof`,
  approveOrder: async (id: string, note?: string) => (await apiClient.post<{ data: Order }>(`/admin/payment/orders/${id}/approve`, { note })).data,
  rejectOrder: async (id: string, note: string) => (await apiClient.post<{ data: Order }>(`/admin/payment/orders/${id}/reject`, { note })).data,
  adminPaymentAccounts: async () => (await apiClient.get<{ data: PaymentAccount[] }>('/admin/payment/accounts')).data,
  createPaymentAccount: async (input: PaymentAccountInput) => (await apiClient.post<{ data: PaymentAccount }>('/admin/payment/accounts', input)).data,
  updatePaymentAccount: async (id: string, input: PaymentAccountInput) => (await apiClient.put<{ data: PaymentAccount }>(`/admin/payment/accounts/${id}`, input)).data,
  deletePaymentAccount: (id: string) => apiClient.delete(`/admin/payment/accounts/${id}`),
  uploadPaymentImage: async (file: File) => (await apiRequest<{ data: { url: string } }>('/admin/uploads/payment-images', { method: 'POST', body: imageForm(file) })).data.url,
  // Site logo
  branding: async () => (await apiClient.get<{ data: Branding }>('/branding')).data,
  updateBranding: async (input: Branding) => (await apiClient.put<{ data: Branding }>('/admin/settings/branding', input)).data,
  uploadLogo: async (file: File) => (await apiRequest<{ data: { url: string } }>('/admin/uploads/branding-images', { method: 'POST', body: imageForm(file) })).data.url,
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
