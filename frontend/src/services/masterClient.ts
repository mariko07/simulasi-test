import type { Category, Question } from '../types';
import { apiClient, apiRequest } from './apiClient';

export type SubcategoryRecord = { id: string; categoryId: string; name: string; slug: string; position: number };
export type CategoryInput = Pick<Category, 'name' | 'slug' | 'tagline' | 'description' | 'available' | 'pastelBg' | 'accentColor' | 'iconName' | 'imageFallbackKeyword'> & { imageUrl?: string | null; id?: string };
export type QuestionInput = Omit<Question, 'id' | 'version' | 'updatedAt'>;
export type ImportRow = { row: number; question: QuestionInput; issues: string[]; duplicateId?: string; included?: boolean };
export type ImportPreview = { draftId: string; rows: ImportRow[]; summary: { total: number; valid: number; failed: number } };

export const masterClient = {
  publicCategories: async () => (await apiClient.get<{ data: Category[] }>('/categories')).data,
  adminCategories: async () => (await apiClient.get<{ data: { categories: Category[]; subcategories: SubcategoryRecord[] } }>('/admin/master/categories')).data,
  createCategory: async (input: CategoryInput) => (await apiClient.post<{ data: Category }>('/admin/master/categories', input)).data,
  updateCategory: async (id: string, input: CategoryInput) => (await apiClient.put<{ data: Category }>(`/admin/master/categories/${id}`, input)).data,
  deleteCategory: (id: string) => apiClient.delete(`/admin/master/categories/${id}`),
  createSubcategory: async (categoryId: string, input: Omit<SubcategoryRecord, 'id' | 'categoryId'>) => (await apiClient.post<{ data: SubcategoryRecord }>(`/admin/master/categories/${categoryId}/subcategories`, input)).data,
  updateSubcategory: async (id: string, input: Omit<SubcategoryRecord, 'id' | 'categoryId'>) => (await apiClient.put<{ data: SubcategoryRecord }>(`/admin/master/subcategories/${id}`, input)).data,
  deleteSubcategory: (id: string) => apiClient.delete(`/admin/master/subcategories/${id}`),
};

export const questionClient = {
  list: async () => (await apiClient.get<{ data: Question[] }>('/admin/questions')).data,
  create: async (input: QuestionInput) => (await apiClient.post<{ data: Question }>('/admin/questions', input)).data,
  update: async (id: string, input: QuestionInput) => (await apiClient.put<{ data: Question }>(`/admin/questions/${id}`, input)).data,
  delete: (id: string) => apiClient.delete(`/admin/questions/${id}`),
  bulkStatus: async (ids: string[], status: Question['status']) => (await apiClient.post<{ data: { updatedCount: number; skippedInPackage: number } }>('/admin/questions/bulk-status', { ids, status })).data,
  bulkTier: async (ids: string[], tier: NonNullable<Question['tier']>) => (await apiClient.post<{ data: { updatedCount: number; skippedInPackage: number } }>('/admin/questions/bulk-tier', { ids, tier })).data,
  bulkDelete: async (ids: string[]) => (await apiClient.post<{ data: { deletedCount: number; skippedInPackage: number; skippedStatus: number } }>('/admin/questions/bulk-delete', { ids })).data,
  approve: async (ids: string[]) => (await apiClient.post<{ data: { approvedCount: number } }>('/admin/questions/approve', { ids })).data,
};

export const importClient = {
  preview: async (file: File, categoryId: string, subcategoryId: string, section: string, subTopic: string, tier: NonNullable<Question['tier']>) => {
    const form = new FormData();
    form.set('file', file);
    form.set('categoryId', categoryId);
    form.set('subcategoryId', subcategoryId);
    form.set('section', section);
    form.set('subTopic', subTopic);
    form.set('tier', tier);
    return (await apiRequest<{ data: ImportPreview }>('/admin/questions/import/preview', { method: 'POST', body: form })).data;
  },
  confirm: async (draftId: string, rows: ImportRow[]) => (await apiClient.post<{ data: { saved: Question[]; savedCount: number; failed: { row: number; reason: string }[]; failedCount: number } }>('/admin/questions/import/confirm', { draftId, confirm: true, rows: rows.map(row => ({ row: row.row, included: row.included !== false, question: row.question })) })).data,
};

export const uploadClient = {
  articleImage: async (file: File) => {
    const form = new FormData();
    form.set('file', file);
    return (await apiRequest<{ data: { url: string } }>('/admin/uploads/article-images', { method: 'POST', body: form })).data.url;
  },
  image: async (file: File) => {
    const form = new FormData();
    form.set('file', file);
    return (await apiRequest<{ data: { url: string } }>('/admin/uploads/images', { method: 'POST', body: form })).data.url;
  },
};
