import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { ApiError, assetUrl } from '../../services/apiClient';
import { uploadClient } from '../../services/masterClient';

const MAX_BYTES = 2 * 1024 * 1024;
const ACCEPT = 'image/png,image/jpeg,image/gif,image/webp';

type Props = {
  value?: string | null;
  onChange: (value: string | null) => void;
  label?: string;
};

// Compact image picker for an answer option: thumbnail, upload/replace button, and remove button.
export const ImageUploadField: React.FC<Props> = ({ value, onChange, label = 'Gambar' }) => {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file?: File) => {
    if (!file) return;
    if (file.size > MAX_BYTES) { setError('Ukuran gambar maksimal 2 MB'); return; }
    setBusy(true); setError('');
    try { onChange(await uploadClient.image(file)); }
    catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Gagal mengunggah gambar'); }
    finally { setBusy(false); if (input.current) input.current.value = ''; }
  };

  return (
    <div className="flex items-center gap-1 shrink-0">
      <input ref={input} type="file" accept={ACCEPT} className="hidden" onChange={e => void handleFile(e.target.files?.[0])} />
      {value && <img src={assetUrl(value)} alt={label} className="w-10 h-10 object-contain rounded-lg border border-[#E3ECE7] bg-white" />}
      <button type="button" disabled={busy} onClick={() => input.current?.click()} title={value ? `Ganti ${label.toLowerCase()} (PNG/JPG/GIF/WEBP, maks 2 MB)` : `Unggah ${label.toLowerCase()} (PNG/JPG/GIF/WEBP, maks 2 MB)`} className="p-1.5 rounded-xl border border-[#E3ECE7] text-[#0F9E9A] hover:bg-[#E5F5ED] disabled:opacity-40">
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
      </button>
      {value && <button type="button" onClick={() => onChange(null)} title="Hapus gambar" className="p-1 rounded-lg text-[#687D78] hover:text-red-600 hover:bg-[#FBE3EA]"><X className="w-3.5 h-3.5" /></button>}
      {error && <span className="text-[10px] text-[#DD6B20] max-w-[120px]">{error}</span>}
    </div>
  );
};
