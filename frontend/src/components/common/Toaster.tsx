import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { toast, type ToastItem } from '../../services/toast';

const styles = {
  success: { box: 'bg-[#E5F5ED] border-[#A8DDD5] text-[#0C807D]', Icon: CheckCircle2 },
  error: { box: 'bg-[#FBE3EA] border-[#F6C8D5] text-red-700', Icon: AlertCircle },
  info: { box: 'bg-white border-[#E3ECE7] text-[#304B47]', Icon: Info },
} as const;

// Renders notifications from services/toast in the top-right corner. Mounted once in main.tsx.
export const Toaster: React.FC = () => {
  const [items, setItems] = useState<ToastItem[]>([]);
  useEffect(() => toast.subscribe(setItems), []);

  return (
    <div aria-live="polite" className="fixed top-4 right-4 left-4 sm:left-auto z-[100] flex flex-col items-end gap-2 pointer-events-none">
      {items.map(item => {
        const { box, Icon } = styles[item.kind];
        return (
          <div key={item.id} role={item.kind === 'error' ? 'alert' : 'status'} className={`pointer-events-auto w-full sm:w-auto sm:min-w-[280px] max-w-sm flex items-start gap-2.5 px-4 py-3 rounded-2xl border shadow-lg text-xs font-semibold ${box}`}>
            <Icon className="w-4 h-4 shrink-0 mt-px" />
            <span className="flex-1 leading-relaxed">{item.message}</span>
            <button type="button" onClick={() => toast.dismiss(item.id)} aria-label="Tutup notifikasi" className="shrink-0 opacity-60 hover:opacity-100"><X className="w-3.5 h-3.5" /></button>
          </div>
        );
      })}
    </div>
  );
};
