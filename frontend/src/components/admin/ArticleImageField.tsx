import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2 } from 'lucide-react';
import { ApiError, assetUrl } from '../../services/apiClient';
import { uploadClient } from '../../services/masterClient';

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];

type Props = { value: string; onChange: (value: string) => void };

// Header image of an article: drop or pick a file, or paste the address of an image hosted elsewhere.
export const ArticleImageField: React.FC<Props> = ({ value, onChange }) => {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file?: File) => {
    if (!file) return;
    if (!TYPES.includes(file.type)) { setError('Format harus PNG, JPG, GIF, atau WEBP'); return; }
    if (file.size > MAX_BYTES) { setError('Ukuran gambar maksimal 2 MB'); return; }
    setBusy(true); setError('');
    try { onChange(await uploadClient.articleImage(file)); }
    catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Gagal mengunggah gambar'); }
    finally { setBusy(false); if (input.current) input.current.value = ''; }
  };

  return (
    <div className="space-y-2">
      <span className="block font-bold text-[#304B47]">Gambar Header</span>
      <input ref={input} type="file" accept={TYPES.join(',')} className="hidden" onChange={e => void handleFile(e.target.files?.[0])} />
      <button
        type="button"
        disabled={busy}
        onClick={() => input.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); if (!busy) void handleFile(e.dataTransfer.files[0]); }}
        className={`w-full p-4 rounded-2xl border-2 border-dashed text-center space-y-2 disabled:opacity-60 ${dragging ? 'border-[#0F9E9A] bg-[#E5F5ED]' : 'border-[#A8DDD5] bg-[#F8FAF9]'}`}
      >
        {value && <img src={assetUrl(value)} alt="Pratinjau gambar header" className="mx-auto max-h-40 rounded-xl object-contain" />}
        {busy ? <Loader2 className="w-6 h-6 mx-auto animate-spin text-[#0F9E9A]" /> : <ImagePlus className="w-6 h-6 mx-auto text-[#0F9E9A]" />}
        <span className="block font-bold text-[#304B47]">{busy ? 'Mengunggah...' : value ? 'Seret gambar baru atau klik untuk mengganti' : 'Seret gambar ke sini atau klik untuk memilih'}</span>
        <span className="block text-[11px] text-[#687D78]">PNG, JPG, GIF, atau WEBP, maksimal 2 MB</span>
      </button>
      {error && <p role="alert" className="text-[11px] font-semibold text-[#DD6B20]">{error}</p>}
      <div className="flex gap-2">
        <input type="text" aria-label="URL gambar header" placeholder="atau tempel URL gambar (https://...)" value={value} onChange={e => onChange(e.target.value)} className="flex-1 px-3 py-2 rounded-xl border border-[#E3ECE7]" />
        {value && <button type="button" onClick={() => { onChange(''); setError(''); }} className="px-3 py-2 rounded-xl border border-[#E3ECE7] text-[#687D78] font-semibold">Hapus gambar</button>}
      </div>
    </div>
  );
};
