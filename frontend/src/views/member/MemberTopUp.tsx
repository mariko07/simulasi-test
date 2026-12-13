import React, { useState, useEffect, useRef } from 'react';
import { appStore } from '../../services/store';
import { businessClient } from '../../services/businessClient';
import { authClient } from '../../services/authClient';
import { apiUrl, assetUrl } from '../../services/apiClient';
import { toast } from '../../services/toast';
import { isOpenOrder, orderStatusClass, orderStatusLabel, paymentMethodLabel, rupiah } from '../../services/orderStatus';
import type { Order, PaymentAccount, TopUpPlan } from '../../types';
import {
  Coins,
  QrCode,
  Landmark,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Clock,
  ArrowRight,
  Check,
  Copy,
  Upload,
  ImageIcon,
} from 'lucide-react';

interface MemberTopUpProps {
  onNavigate: (view: string, param?: string) => void;
}

const formatDateTime = (iso?: string) => iso ? new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-';

async function copyText(value: string, label: string) {
  try { await navigator.clipboard.writeText(value); toast.success(`${label} disalin`); }
  catch { toast.info(`Salin manual: ${value}`); }
}

async function refreshMemberData() {
  const [data, session] = await Promise.all([businessClient.memberData(), authClient.me()]);
  appStore.setBusinessData(data); appStore.setAuthenticatedUser(session.data.user);
}

export const MemberTopUp: React.FC<MemberTopUpProps> = ({ onNavigate }) => {
  const state = appStore.getState();
  const currentUser = state.currentUser;
  const [plans, setPlans] = useState<TopUpPlan[]>([]);
  const [accounts, setAccounts] = useState<PaymentAccount[] | null>(null);
  const [checkoutError, setCheckoutError] = useState('');
  const [creating, setCreating] = useState(false);
  const requestKey = useRef(crypto.randomUUID());
  const [selectedPlanId, setSelectedPlanId] = useState<string>('topup-popular');
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);

  useEffect(() => {
    businessClient.plans().then(setPlans).catch(error => setCheckoutError(error instanceof Error ? error.message : 'Gagal memuat paket poin'));
    businessClient.paymentAccounts().then(list => { setAccounts(list); if (list[0]) setSelectedAccountId(list[0].id); })
      .catch(error => { setAccounts([]); setCheckoutError(error instanceof Error ? error.message : 'Gagal memuat metode pembayaran'); });
  }, []);

  const myOrders = state.orders.filter(o => o.userId === currentUser.id);
  const openOrders = myOrders.filter(isOpenOrder);
  const activeOrder = activeOrderId ? myOrders.find(o => o.id === activeOrderId) ?? null : null;
  const selectedPlan = plans.find(p => p.id === selectedPlanId);

  const handleCreateOrder = async () => {
    if (creating || !selectedAccountId) return;
    setCreating(true);
    try {
      const order = await businessClient.createOrder(selectedPlanId, selectedAccountId, requestKey.current);
      requestKey.current = crypto.randomUUID();
      setCheckoutError('');
      appStore.setBusinessData(await businessClient.memberData());
      setActiveOrderId(order.id);
      toast.success(`Order ${order.orderNumber} dibuat. Silakan lakukan pembayaran.`);
    } catch (error) { setCheckoutError(error instanceof Error ? error.message : 'Gagal membuat order'); toast.error(error, 'Gagal membuat order'); }
    finally { setCreating(false); }
  };

  return (
    <div className="space-y-10">
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-[#304B47]">Beli & Top Up Poin</h1>
        <p className="text-xs sm:text-sm text-[#687D78]">
          Isi saldo poin untuk membuka akses paket simulasi tryout impian Anda.
        </p>
      </div>

      {/* Current Balance Banner */}
      <div className="p-6 rounded-3xl bg-white border border-[#E3ECE7] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs">
        <div>
          <span className="text-xs font-bold text-[#687D78]">Saldo Akun Anda Saat Ini:</span>
          <div className="flex items-center gap-2 mt-1">
            <Coins className="w-5 h-5 text-[#0F9E9A]" />
            <span className="text-3xl font-black text-[#0F9E9A] font-mono tabular-nums">{currentUser.points} Poin</span>
          </div>
        </div>
        <button onClick={() => onNavigate('member-transactions')} className="text-xs font-bold text-[#0F9E9A] hover:underline">
          Lihat Riwayat Transaksi & Ledger →
        </button>
      </div>

      {/* Orders still waiting for payment or verification */}
      {openOrders.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-bold text-[#304B47]">Order Berjalan</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {openOrders.map(o => (
              <div key={o.id} className="p-4 rounded-2xl bg-white border border-[#E3ECE7] flex items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <p className="font-mono text-xs font-bold text-[#304B47] truncate">{o.orderNumber}</p>
                  <p className="text-xs text-[#687D78]">{o.planName} · <strong className="text-[#304B47]">{rupiah(o.transferAmount)}</strong></p>
                  <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${orderStatusClass[o.status]}`}>{orderStatusLabel[o.status]}</span>
                </div>
                <button type="button" onClick={() => setActiveOrderId(o.id)} className="shrink-0 px-4 py-2 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white text-xs font-bold">
                  {o.status === 'pending' ? 'Bayar & Upload Bukti' : 'Lihat Detail'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 1: Select Top Up Plan */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-[#304B47]">1. Pilih Paket Poin</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {plans.map((plan) => {
            const isSelected = selectedPlanId === plan.id;
            return (
              <div
                key={plan.id}
                onClick={() => setSelectedPlanId(plan.id)}
                className={`p-5 rounded-3xl border cursor-pointer transition-all flex flex-col justify-between text-center relative ${
                  isSelected ? 'bg-[#F8FAF9] border-[#0F9E9A] ring-2 ring-[#73BDB2]/40 shadow-sm' : 'bg-white border-[#E3ECE7] hover:border-[#A8DDD5]'
                }`}
              >
                {plan.isPopular && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#0F9E9A] text-white text-[10px] font-extrabold">Terfavorit</span>
                )}
                <div className="space-y-3">
                  <p className="text-xs font-bold text-[#687D78] uppercase">{plan.name}</p>
                  <p className="text-xl font-black text-[#304B47]">{rupiah(plan.rupiahPrice)}</p>
                  <div className="p-3 rounded-2xl bg-white border border-[#E3ECE7] space-y-0.5">
                    <p className="text-2xl font-black text-[#0F9E9A] font-mono tabular-nums">{plan.totalPoints}</p>
                    <p className="text-[11px] font-bold text-[#304B47]">Poin</p>
                    {plan.bonusPoints > 0
                      ? <p className="text-[10px] text-emerald-700 font-semibold">+{plan.bonusPoints} bonus</p>
                      : <p className="text-[10px] text-[#687D78]">reguler</p>}
                  </div>
                </div>
                <div className="pt-3">
                  <span className={`w-full py-1.5 rounded-xl text-xs font-bold block transition-colors ${isSelected ? 'bg-[#0F9E9A] text-white' : 'text-[#687D78]'}`}>
                    {isSelected ? 'Terpilih' : 'Pilih'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step 2: Select bank account or QRIS */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-[#304B47]">2. Pilih Metode Pembayaran</h2>
        {accounts === null ? (
          <p className="text-xs text-[#687D78]">Memuat metode pembayaran...</p>
        ) : accounts.length === 0 ? (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Metode pembayaran belum tersedia. Silakan hubungi tim bantuan.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {accounts.map(account => {
              const Icon = account.type === 'bank' ? Landmark : QrCode;
              const isSelected = selectedAccountId === account.id;
              return (
                <div
                  key={account.id}
                  onClick={() => setSelectedAccountId(account.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                    isSelected ? 'bg-[#E5F5ED] border-[#0F9E9A] shadow-xs' : 'bg-white border-[#E3ECE7] hover:bg-[#F8FAF9]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isSelected ? 'bg-[#0F9E9A] text-white' : 'bg-[#F8FAF9] text-[#687D78] border border-[#E3ECE7]'}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#304B47]">{account.type === 'bank' ? `Transfer ${account.label}` : `QRIS ${account.label}`}</p>
                      <p className="text-[11px] text-[#687D78]">a.n. {account.accountHolder}</p>
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? 'border-[#0F9E9A] bg-[#0F9E9A] text-white' : 'border-[#E3ECE7]'}`}>
                    {isSelected && <Check className="w-3 h-3" />}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Checkout */}
      <div className="p-6 rounded-3xl bg-white border border-[#E3ECE7] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <p className="text-xs text-[#687D78]">Harga Paket:</p>
          <p className="text-2xl font-black text-[#304B47]">{rupiah(selectedPlan?.rupiahPrice ?? 0)}</p>
          <p className="text-[11px] text-[#687D78]">Nominal transfer akan ditambah kode unik 3 digit untuk verifikasi.</p>
        </div>
        <button
          onClick={handleCreateOrder}
          disabled={creating || !selectedPlan || !selectedAccountId}
          className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-[#0F9E9A] hover:bg-[#0C807D] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm shadow-xs transition-colors flex items-center justify-center gap-2 min-h-[48px]"
        >
          <span>{creating ? 'Membuat Order...' : 'Buat Order & Lihat Instruksi'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
      {checkoutError && <p role="alert" className="text-xs text-red-700">{checkoutError}</p>}

      {activeOrder && <PaymentInstructions order={activeOrder} onClose={() => setActiveOrderId(null)} onNavigate={onNavigate} />}
    </div>
  );
};

const PaymentInstructions: React.FC<{ order: Order; onClose: () => void; onNavigate: (view: string) => void }> = ({ order, onClose, onNavigate }) => {
  const details = order.paymentDetails;
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const canUpload = isOpenOrder(order);

  useEffect(() => {
    if (!file) { setPreview(''); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0] ?? null;
    setUploadError('');
    if (picked && picked.size > 2 * 1024 * 1024) { setUploadError('Ukuran gambar maksimal 2 MB.'); setFile(null); return; }
    setFile(picked);
  };

  const handleUpload = async () => {
    if (!file || uploading) return;
    setUploading(true);
    try {
      await businessClient.uploadProof(order.id, file);
      setFile(null);
      await refreshMemberData();
      toast.success('Bukti transfer terkirim. Admin akan memverifikasi pembayaran Anda.');
    } catch (error) { setUploadError(error instanceof Error ? error.message : 'Gagal mengunggah bukti'); toast.error(error, 'Gagal mengunggah bukti'); }
    finally { setUploading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#304B47]/40 backdrop-blur-xs" onClick={onClose} />
      <div role="dialog" aria-modal="true" className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-[#E3ECE7] p-6 sm:p-8 z-10 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="space-y-1 pb-4 border-b border-[#E3ECE7]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xl font-extrabold text-[#304B47]">Instruksi Pembayaran</h3>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${orderStatusClass[order.status]}`}>{orderStatusLabel[order.status]}</span>
          </div>
          <p className="text-xs text-[#687D78]">No. Order: <strong className="font-mono text-[#304B47]">{order.orderNumber}</strong> · {order.planName}</p>
        </div>

        {/* Amount to transfer */}
        <div className="p-4 rounded-2xl bg-[#F8FAF9] border border-[#E3ECE7] space-y-2">
          <p className="text-xs text-[#687D78]">Total yang harus dibayar:</p>
          <div className="flex items-center justify-between gap-2">
            <p className="text-3xl font-black text-[#0F9E9A] font-mono tabular-nums">{rupiah(order.transferAmount)}</p>
            <button type="button" onClick={() => copyText(String(order.transferAmount), 'Nominal')} className="px-3 py-1.5 rounded-lg border border-[#E3ECE7] bg-white text-xs font-bold text-[#304B47] flex items-center gap-1"><Copy className="w-3.5 h-3.5" />Salin</button>
          </div>
          <p className="text-[11px] text-[#687D78]">Harga {rupiah(order.rupiahAmount)} + kode unik <strong>{order.uniqueCode}</strong>.</p>
          <p className="text-[11px] font-bold text-amber-800">Transfer tepat sampai 3 digit terakhir agar pembayaran mudah dicocokkan.</p>
        </div>

        {/* Where to pay */}
        {details && (details.type === 'bank' ? (
          <div className="p-4 rounded-2xl border border-[#E3ECE7] space-y-2 text-xs">
            <p className="font-bold text-[#304B47] flex items-center gap-2"><Landmark className="w-4 h-4 text-[#0F9E9A]" />Transfer ke rekening {details.label}</p>
            <div className="flex items-center justify-between gap-2">
              <span className="text-lg font-black font-mono text-[#304B47] tracking-wide">{details.accountNumber}</span>
              <button type="button" onClick={() => copyText((details.accountNumber ?? '').replace(/\D/g, ''), 'Nomor rekening')} className="px-3 py-1.5 rounded-lg border border-[#E3ECE7] text-xs font-bold text-[#304B47] flex items-center gap-1"><Copy className="w-3.5 h-3.5" />Salin</button>
            </div>
            <p className="text-[#687D78]">Atas nama: <strong className="text-[#304B47]">{details.accountHolder}</strong></p>
          </div>
        ) : (
          <div className="p-4 rounded-2xl border border-[#E3ECE7] space-y-2 text-xs text-center">
            <p className="font-bold text-[#304B47] flex items-center justify-center gap-2"><QrCode className="w-4 h-4 text-[#0F9E9A]" />Scan QRIS {details.label}</p>
            {details.qrImageUrl && <img src={assetUrl(details.qrImageUrl)} alt={`QRIS ${details.label}`} className="mx-auto w-60 h-60 object-contain rounded-xl border border-[#E3ECE7] bg-white" />}
            <p className="text-[#687D78]">a.n. <strong className="text-[#304B47]">{details.accountHolder}</strong>. Masukkan nominal persis {rupiah(order.transferAmount)}.</p>
          </div>
        ))}

        {order.status === 'pending' && order.expiresAt && (
          <p className="text-[11px] text-[#687D78] flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />Bayar dan upload bukti sebelum {formatDateTime(order.expiresAt)}.</p>
        )}

        {/* Status messages */}
        {order.status === 'awaiting_review' && (
          <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 text-xs text-sky-800 flex items-start gap-2">
            <Clock className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Bukti transfer sudah diterima ({formatDateTime(order.proofUploadedAt)}). Poin akan masuk setelah admin memverifikasi pembayaran.</span>
          </div>
        )}
        {order.status === 'paid' && (
          <div className="p-4 rounded-2xl bg-[#E5F5ED] border border-[#A8DDD5] text-center space-y-2">
            <p className="text-xs font-bold text-[#0F9E9A] flex items-center justify-center gap-1.5"><CheckCircle2 className="w-4 h-4" />Pembayaran terverifikasi, {order.totalPoints} poin telah ditambahkan.</p>
            <button type="button" onClick={() => { onClose(); onNavigate('member-catalog'); }} className="px-5 py-2 rounded-xl bg-[#0F9E9A] text-white font-bold text-xs hover:bg-[#0C807D]">Gunakan Poin di Katalog →</button>
          </div>
        )}
        {order.status === 'rejected' && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
            <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Pembayaran ditolak{order.reviewNote ? `: ${order.reviewNote}` : ''}. Hubungi tim bantuan bila Anda sudah mentransfer.</span>
          </div>
        )}
        {order.status === 'expired' && (
          <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200 text-xs text-gray-700">Order kedaluwarsa. Silakan buat order baru.</div>
        )}

        {/* Receipt upload */}
        {canUpload && (
          <div className="space-y-2.5 pt-1">
            <p className="text-xs font-bold text-[#304B47]">{order.hasProof ? 'Ganti Bukti Transfer' : 'Upload Bukti Transfer'}</p>
            <label className="flex items-center gap-3 p-3 rounded-2xl border border-dashed border-[#A8DDD5] bg-[#F8FAF9] cursor-pointer hover:bg-[#E5F5ED]">
              <ImageIcon className="w-5 h-5 text-[#0F9E9A] shrink-0" />
              <span className="text-xs text-[#687D78] truncate">{file ? file.name : 'Pilih foto/screenshot bukti (PNG, JPG, WEBP, maks. 2 MB)'}</span>
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleFile} className="hidden" />
            </label>
            {preview && <img src={preview} alt="Pratinjau bukti transfer" className="max-h-56 mx-auto rounded-xl border border-[#E3ECE7]" />}
            {uploadError && <p role="alert" className="text-xs text-red-700">{uploadError}</p>}
            <button type="button" onClick={handleUpload} disabled={!file || uploading} className="w-full py-2.5 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs flex items-center justify-center gap-2">
              <Upload className="w-4 h-4" />{uploading ? 'Mengunggah...' : 'Kirim Bukti Transfer'}
            </button>
          </div>
        )}
        {order.hasProof && (
          <a href={apiUrl(businessClient.proofPath(order.id))} target="_blank" rel="noreferrer" className="block text-center text-xs font-bold text-[#0F9E9A] hover:underline">Lihat bukti yang sudah dikirim</a>
        )}

        <div className="pt-2 border-t border-[#E3ECE7] flex items-center justify-between">
          <span className="text-[11px] text-[#687D78]">{paymentMethodLabel(order)}</span>
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-[#687D78] hover:bg-[#F8FAF9]">Tutup</button>
        </div>
      </div>
    </div>
  );
};
