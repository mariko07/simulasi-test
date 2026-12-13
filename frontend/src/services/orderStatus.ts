import type { Order, PaymentStatus } from '../types';

export const orderStatusLabel: Record<PaymentStatus, string> = {
  pending: 'Menunggu Pembayaran',
  awaiting_review: 'Menunggu Verifikasi',
  paid: 'Lunas',
  rejected: 'Ditolak',
  failed: 'Gagal',
  expired: 'Kedaluwarsa',
};

export const orderStatusClass: Record<PaymentStatus, string> = {
  pending: 'bg-amber-50 text-amber-800',
  awaiting_review: 'bg-sky-50 text-sky-800',
  paid: 'bg-[#E5F5ED] text-[#0F9E9A]',
  rejected: 'bg-red-50 text-red-700',
  failed: 'bg-red-50 text-red-700',
  expired: 'bg-gray-100 text-gray-700',
};

export const isOpenOrder = (order: Order) => order.status === 'pending' || order.status === 'awaiting_review';

export function paymentMethodLabel(order: Order) {
  const details = order.paymentDetails;
  if (details) return details.type === 'bank' ? `Transfer ${details.label}` : `QRIS ${details.label}`;
  return order.paymentMethod.replace(/_/g, ' ').toUpperCase();
}

export const rupiah = (value: number) => `Rp${value.toLocaleString('id-ID')}`;
