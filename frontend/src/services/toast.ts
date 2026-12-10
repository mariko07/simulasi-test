import { ApiError } from './apiClient';

export type ToastKind = 'success' | 'error' | 'info';
export type ToastItem = { id: number; kind: ToastKind; message: string };

type Listener = (items: ToastItem[]) => void;

const DURATION_MS = { success: 3500, info: 3500, error: 6000 } as const;
const MAX_VISIBLE = 4;

let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<Listener>();
const emit = () => listeners.forEach(listener => listener(items));

function dismiss(id: number) {
  items = items.filter(item => item.id !== id);
  emit();
}

function show(kind: ToastKind, message: string) {
  const id = nextId++;
  items = [...items, { id, kind, message }].slice(-MAX_VISIBLE);
  emit();
  setTimeout(() => dismiss(id), DURATION_MS[kind]);
}

// Global notifications. Call toast.success('Soal berhasil ditambahkan') after a successful action and
// toast.error(cause, 'Gagal menyimpan soal') in a catch block; the server's message is shown when available.
export const toast = {
  success: (message: string) => show('success', message),
  info: (message: string) => show('info', message),
  error: (cause: unknown, fallback = 'Terjadi kesalahan') => show('error', cause instanceof ApiError || cause instanceof Error ? cause.message || fallback : typeof cause === 'string' ? cause : fallback),
  dismiss,
  subscribe(listener: Listener) {
    listeners.add(listener);
    listener(items);
    return () => { listeners.delete(listener); };
  },
};
