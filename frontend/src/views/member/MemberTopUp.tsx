import React, { useState, useEffect, useRef } from 'react';
import { appStore } from '../../services/store';
import { businessClient } from '../../services/businessClient';
import { authClient } from '../../services/authClient';
import { toast } from '../../services/toast';
import { PaymentMethod, PaymentStatus, Order, type TopUpPlan } from '../../types';
import { 
  Coins, 
  QrCode, 
  CreditCard, 
  Smartphone, 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  Clock, 
  ArrowRight,
  ShieldCheck,
  Check
} from 'lucide-react';

interface MemberTopUpProps {
  onNavigate: (view: string, param?: string) => void;
}

export const MemberTopUp: React.FC<MemberTopUpProps> = ({ onNavigate }) => {
  const state = appStore.getState();
  const currentUser = state.currentUser;
  const [plans, setPlans] = useState<TopUpPlan[]>([]);
  const [checkoutError, setCheckoutError] = useState('');
  const [creating, setCreating] = useState(false);
  const requestKey = useRef(crypto.randomUUID());
  useEffect(() => { businessClient.plans().then(setPlans).catch(error => setCheckoutError(error instanceof Error ? error.message : 'Gagal memuat paket poin')); }, []);

  const [selectedPlanId, setSelectedPlanId] = useState<string>('topup-popular');
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('qris');

  // Active simulated checkout modal
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [simulationResult, setSimulationResult] = useState<{ success: boolean; message: string } | null>(null);

  const paymentMethods: { id: PaymentMethod; label: string; icon: any; note: string }[] = [
    { id: 'qris', label: 'QRIS (Gopay/OVO/ShopeePay/Dana)', icon: QrCode, note: 'Scan QR instan' },
    { id: 'va_bca', label: 'BCA Virtual Account', icon: CreditCard, note: 'Otomatis terverifikasi' },
    { id: 'va_mandiri', label: 'Mandiri Virtual Account', icon: CreditCard, note: 'Otomatis terverifikasi' },
    { id: 'va_bri', label: 'BRI Virtual Account (BRIVA)', icon: CreditCard, note: 'Otomatis terverifikasi' },
    { id: 'gopay', label: 'GoPay E-Wallet', icon: Smartphone, note: 'Direct connect demo' },
    { id: 'ovo', label: 'OVO E-Wallet', icon: Smartphone, note: 'Push notifikasi demo' },
  ];

  const handleCreateOrder = async () => {
    if (creating) return;
    setCreating(true);
    try {
      const order = await businessClient.createOrder(selectedPlanId, selectedMethod, requestKey.current);
      requestKey.current = crypto.randomUUID();
      setActiveOrder(order); setSimulationResult(null); setCheckoutError('');
      toast.success(`Order ${order.orderNumber} berhasil dibuat`);
      appStore.setBusinessData(await businessClient.memberData());
    } catch (error) { setCheckoutError(error instanceof Error ? error.message : 'Gagal membuat order'); toast.error(error, 'Gagal membuat order'); }
    finally { setCreating(false); }
  };

  const handleSimulateStatus = async (status: PaymentStatus) => {
    if (!activeOrder) return;
    try {
      const updated = await businessClient.simulateOrder(activeOrder.id, status as 'paid' | 'failed' | 'expired');
      setActiveOrder(updated);
      if (updated.status === 'paid') toast.success(`Pembayaran berhasil, ${updated.totalPoints} poin ditambahkan`); else toast.info(`Status pembayaran: ${updated.status}`);
      setSimulationResult({ success: true, message: updated.status === 'paid' ? 'Pembayaran demo berhasil; poin telah ditambahkan.' : `Status pembayaran: ${updated.status}` });
      const [data, session] = await Promise.all([businessClient.memberData(), authClient.me()]);
      appStore.setBusinessData(data); appStore.setAuthenticatedUser(session.data.user);
    } catch (error) { setSimulationResult({ success: false, message: error instanceof Error ? error.message : 'Gagal memperbarui pembayaran' }); toast.error(error, 'Gagal memperbarui pembayaran'); }
  };

  return (
    <div className="space-y-10">
      {/* Header */}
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
        <button
          onClick={() => onNavigate('member-transactions')}
          className="text-xs font-bold text-[#0F9E9A] hover:underline"
        >
          Lihat Riwayat Transaksi & Ledger →
        </button>
      </div>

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
                  isSelected
                    ? 'bg-[#F8FAF9] border-[#0F9E9A] ring-2 ring-[#73BDB2]/40 shadow-sm'
                    : 'bg-white border-[#E3ECE7] hover:border-[#A8DDD5]'
                }`}
              >
                {plan.isPopular && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#0F9E9A] text-white text-[10px] font-extrabold">
                    Terfavorit
                  </span>
                )}

                <div className="space-y-3">
                  <p className="text-xs font-bold text-[#687D78] uppercase">{plan.name}</p>
                  <p className="text-xl font-black text-[#304B47]">
                    Rp{plan.rupiahPrice.toLocaleString('id-ID')}
                  </p>

                  <div className="p-3 rounded-2xl bg-white border border-[#E3ECE7] space-y-0.5">
                    <p className="text-2xl font-black text-[#0F9E9A] font-mono tabular-nums">
                      {plan.totalPoints}
                    </p>
                    <p className="text-[11px] font-bold text-[#304B47]">Poin</p>
                    {plan.bonusPoints > 0 ? (
                      <p className="text-[10px] text-emerald-700 font-semibold">
                        +{plan.bonusPoints} bonus
                      </p>
                    ) : (
                      <p className="text-[10px] text-[#687D78]">reguler</p>
                    )}
                  </div>
                </div>

                <div className="pt-3">
                  <span className={`w-full py-1.5 rounded-xl text-xs font-bold block transition-colors ${
                    isSelected ? 'bg-[#0F9E9A] text-white' : 'text-[#687D78]'
                  }`}>
                    {isSelected ? 'Terpilih' : 'Pilih'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step 2: Select Payment Method */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-[#304B47]">2. Pilih Metode Pembayaran</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {paymentMethods.map((pm) => {
            const Icon = pm.icon;
            const isSelected = selectedMethod === pm.id;
            return (
              <div
                key={pm.id}
                onClick={() => setSelectedMethod(pm.id)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                  isSelected
                    ? 'bg-[#E5F5ED] border-[#0F9E9A] shadow-xs'
                    : 'bg-white border-[#E3ECE7] hover:bg-[#F8FAF9]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    isSelected ? 'bg-[#0F9E9A] text-white' : 'bg-[#F8FAF9] text-[#687D78] border border-[#E3ECE7]'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#304B47]">{pm.label}</p>
                    <p className="text-[11px] text-[#687D78]">{pm.note}</p>
                  </div>
                </div>
                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  isSelected ? 'border-[#0F9E9A] bg-[#0F9E9A] text-white' : 'border-[#E3ECE7]'
                }`}>
                  {isSelected && <Check className="w-3 h-3" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Checkout Action Button */}
      <div className="p-6 rounded-3xl bg-white border border-[#E3ECE7] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <p className="text-xs text-[#687D78]">Total Pembayaran:</p>
          <p className="text-2xl font-black text-[#304B47]">
            Rp{plans.find(p => p.id === selectedPlanId)?.rupiahPrice.toLocaleString('id-ID') || '0'}
          </p>
        </div>
        <button
          onClick={handleCreateOrder}
          disabled={creating || !plans.length || !import.meta.env.DEV}
          className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white font-bold text-sm shadow-xs transition-colors flex items-center justify-center gap-2 min-h-[48px]"
        >
          <span>{import.meta.env.DEV ? 'Lanjut ke Simulator Gateway' : 'Gateway Belum Tersedia'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
        {checkoutError && <p role="alert" className="text-xs text-red-700">{checkoutError}</p>}
      </div>

      {/* SIMULATED GATEWAY CHECKOUT MODAL */}
      {activeOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#304B47]/40 backdrop-blur-xs" onClick={() => setActiveOrder(null)} />
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-[#E3ECE7] p-6 sm:p-8 z-10 space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Header with Demo Warning */}
            <div className="space-y-2 pb-4 border-b border-[#E3ECE7]">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Pembayaran Demo — Tidak ada uang sungguhan</span>
              </div>
              <h3 className="text-xl font-extrabold text-[#304B47]">
                Simulator Gateway Pembayaran
              </h3>
              <p className="text-xs text-[#687D78]">
                Nomor Referensi: <strong className="font-mono text-[#304B47]">{activeOrder.orderNumber}</strong>
              </p>
            </div>

            {/* Order Details Summary */}
            <div className="p-4 rounded-2xl bg-[#F8FAF9] border border-[#E3ECE7] text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#687D78]">Paket Poin:</span>
                <span className="font-bold text-[#304B47]">{activeOrder.planName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#687D78]">Metode:</span>
                <span className="font-bold text-[#304B47] uppercase">{activeOrder.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#687D78]">Total Nominal:</span>
                <span className="font-bold text-[#0F9E9A] text-sm">
                  Rp{activeOrder.rupiahAmount.toLocaleString('id-ID')}
                </span>
              </div>
              <div className="flex justify-between pt-1 border-t border-[#E3ECE7]">
                <span className="text-[#687D78]">Status Pembayaran:</span>
                <span className={`font-bold px-2 py-0.5 rounded-md ${
                  activeOrder.status === 'paid' ? 'bg-[#E5F5ED] text-[#0F9E9A]' :
                  activeOrder.status === 'failed' ? 'bg-red-50 text-red-700' :
                  activeOrder.status === 'expired' ? 'bg-gray-100 text-gray-700' :
                  'bg-amber-50 text-amber-800'
                }`}>
                  {activeOrder.status.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Simulation Feedback Alert */}
            {simulationResult && (
              <div className={`p-4 rounded-2xl text-xs font-bold flex items-start gap-2 ${
                simulationResult.success ? 'bg-[#E5F5ED] text-[#0F9E9A] border border-[#A8DDD5]' : 'bg-red-50 text-red-700 border border-red-200'
              }`}>
                {simulationResult.success ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                <span>{simulationResult.message}</span>
              </div>
            )}

            {/* Interactive Demo Control Buttons */}
            {activeOrder.status !== 'paid' && import.meta.env.DEV ? (
              <div className="space-y-2.5">
                <p className="text-xs font-bold text-[#304B47]">Uji Hasil Pembayaran Demo:</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleSimulateStatus('paid')}
                    className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Sukses (+Poin)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulateStatus('failed')}
                    className="py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Gagal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulateStatus('expired')}
                    className="py-2.5 px-3 rounded-xl bg-gray-600 hover:bg-gray-700 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Kedaluwarsa</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-[#E5F5ED] border border-[#A8DDD5] text-center space-y-2">
                <p className="text-xs font-bold text-[#0F9E9A]">Poin Telah Ditambahkan ke Akun!</p>
                <p className="text-xs text-[#687D78]">Saldo terbaru Anda: {currentUser.points} Poin</p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveOrder(null);
                    onNavigate('member-catalog');
                  }}
                  className="px-5 py-2 rounded-xl bg-[#0F9E9A] text-white font-bold text-xs hover:bg-[#0C807D]"
                >
                  Gunakan Poin di Katalog →
                </button>
              </div>
            )}

            <div className="pt-2 border-t border-[#E3ECE7] flex justify-end">
              <button
                type="button"
                onClick={() => setActiveOrder(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#687D78] hover:bg-[#F8FAF9]"
              >
                Tutup Jendela
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
