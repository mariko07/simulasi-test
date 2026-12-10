import React, { useEffect, useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { appStore } from '../../services/store';
import { masterClient, type CategoryInput, type SubcategoryRecord } from '../../services/masterClient';
import type { Category } from '../../types';
import { ApiError } from '../../services/apiClient';
import { toast } from '../../services/toast';

const slugify = (value: string) => value.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const blank: CategoryInput = { name: '', slug: '', tagline: '', description: '', available: true, pastelBg: '#E5F5ED', accentColor: '#0F9E9A', iconName: 'BookOpen', imageFallbackKeyword: 'test', imageUrl: '' };

export const MasterDataModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<SubcategoryRecord[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [form, setForm] = useState<CategoryInput>(blank);
  const [subName, setSubName] = useState('');
  const [editingSub, setEditingSub] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const load = async (keepId?: string) => {
    const data = await masterClient.adminCategories();
    setCategories(data.categories);
    setSubcategories(data.subcategories);
    appStore.setCategories(data.categories);
    if (keepId && data.categories.some(category => category.id === keepId)) setSelectedId(keepId);
  };
  useEffect(() => { void load().catch(error => setMessage(error instanceof Error ? error.message : 'Gagal memuat master data')); }, []);
  useEffect(() => {
    const category = categories.find(item => item.id === selectedId);
    setForm(category ? { id: category.id, name: category.name, slug: category.slug, tagline: category.tagline, description: category.description, available: category.available, pastelBg: category.pastelBg, accentColor: category.accentColor, iconName: category.iconName, imageFallbackKeyword: category.imageFallbackKeyword, imageUrl: category.imageUrl || '' } : blank);
    setSubName(''); setEditingSub(null);
  }, [selectedId, categories]);

  const errorText = (error: unknown) => error instanceof ApiError ? error.message : error instanceof Error ? error.message : 'Permintaan gagal';
  const saveCategory = async (event: React.FormEvent) => {
    event.preventDefault(); setMessage('');
    try {
      const input = { ...form, slug: form.slug || slugify(form.name), imageUrl: form.imageUrl || null };
      const saved = selectedId ? await masterClient.updateCategory(selectedId, input) : await masterClient.createCategory(input);
      await load(saved.id);
      toast.success(selectedId ? 'Kategori berhasil diperbarui' : 'Kategori berhasil ditambahkan');
    } catch (error) { setMessage(errorText(error)); toast.error(errorText(error)); }
  };
  const removeCategory = async () => {
    if (!selectedId || !window.confirm('Hapus kategori ini?')) return;
    try { await masterClient.deleteCategory(selectedId); setSelectedId(''); await load(); toast.success('Kategori berhasil dihapus'); }
    catch (error) { setMessage(errorText(error)); toast.error(errorText(error)); }
  };
  const saveSubcategory = async (event: React.FormEvent) => {
    event.preventDefault(); if (!selectedId) return;
    try {
      const existing = subcategories.find(item => item.id === editingSub);
      const input = { name: subName, slug: slugify(subName), position: existing?.position ?? subcategories.filter(item => item.categoryId === selectedId).length };
      if (editingSub) await masterClient.updateSubcategory(editingSub, input);
      else await masterClient.createSubcategory(selectedId, input);
      setSubName(''); setEditingSub(null); await load(selectedId); toast.success(editingSub ? 'Subkategori berhasil diperbarui' : 'Subkategori berhasil ditambahkan');
    } catch (error) { setMessage(errorText(error)); toast.error(errorText(error)); }
  };
  const removeSubcategory = async (id: string) => {
    if (!window.confirm('Hapus subkategori ini?')) return;
    try { await masterClient.deleteSubcategory(id); await load(selectedId); toast.success('Subkategori berhasil dihapus'); }
    catch (error) { setMessage(errorText(error)); toast.error(errorText(error)); }
  };

  const inputClass = 'w-full px-3 py-2 rounded-xl border border-[#E3ECE7] bg-white text-[#304B47] text-xs focus:outline-none focus:border-[#0F9E9A]';
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#304B47]/40 backdrop-blur-xs" onClick={onClose} />
      <div className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-[#E3ECE7] p-6 max-h-[90vh] overflow-y-auto z-10 space-y-5 text-xs text-[#304B47]">
        <div className="flex items-center justify-between border-b border-[#E3ECE7] pb-3">
          <div><p className="font-bold text-[#0F9E9A]">Master Data</p><h2 className="text-lg font-bold">Kategori & Subkategori Tes</h2></div>
          <button onClick={onClose} className="p-1 text-[#687D78]"><X className="w-5 h-5" /></button>
        </div>
        {message && <p className="p-3 rounded-xl bg-[#F8FAF9] border border-[#E3ECE7] text-[#304B47]">{message}</p>}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-2">
            <button onClick={() => setSelectedId('')} className="w-full px-3 py-2 rounded-xl bg-[#E5F5ED] text-[#0F9E9A] font-bold text-left flex items-center gap-2"><Plus className="w-4 h-4" />Kategori Baru</button>
            {categories.map(category => <button key={category.id} onClick={() => setSelectedId(category.id)} className={`w-full px-3 py-2.5 rounded-xl border text-left font-semibold ${selectedId === category.id ? 'bg-[#E5F5ED] border-[#A8DDD5] text-[#0F9E9A]' : 'bg-white border-[#E3ECE7] hover:bg-[#F8FAF9]'}`}>{category.name}</button>)}
          </div>
          <div className="lg:col-span-8 space-y-5">
            <form onSubmit={saveCategory} className="space-y-3">
              <div className="grid grid-cols-2 gap-3"><label className="font-bold">Nama Kategori<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value, slug: selectedId ? form.slug : slugify(e.target.value) })} className={`${inputClass} mt-1`} /></label><label className="font-bold">Slug<input required value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} className={`${inputClass} mt-1`} /></label></div>
              <label className="block font-bold">Tagline<input value={form.tagline} onChange={e => setForm({ ...form, tagline: e.target.value })} className={`${inputClass} mt-1`} /></label>
              <label className="block font-bold">Deskripsi<textarea rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className={`${inputClass} mt-1`} /></label>
              <div className="grid grid-cols-2 gap-3"><label className="font-bold">Warna Latar<input type="color" value={form.pastelBg} onChange={e => setForm({ ...form, pastelBg: e.target.value })} className={`${inputClass} mt-1 h-10`} /></label><label className="font-bold">Warna Aksen<input type="color" value={form.accentColor} onChange={e => setForm({ ...form, accentColor: e.target.value })} className={`${inputClass} mt-1 h-10`} /></label></div>
              <div className="grid grid-cols-2 gap-3"><label className="font-bold">Nama Ikon<input value={form.iconName} onChange={e => setForm({ ...form, iconName: e.target.value })} className={`${inputClass} mt-1`} /></label><label className="font-bold">Kata Kunci Gambar<input value={form.imageFallbackKeyword} onChange={e => setForm({ ...form, imageFallbackKeyword: e.target.value })} className={`${inputClass} mt-1`} /></label></div>
              <label className="block font-bold">URL Gambar<input type="url" value={form.imageUrl || ''} onChange={e => setForm({ ...form, imageUrl: e.target.value })} className={`${inputClass} mt-1`} /></label>
              <label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={form.available} onChange={e => setForm({ ...form, available: e.target.checked })} /> Tersedia untuk publik</label>
              <div className="flex justify-end gap-2"><button type="button" onClick={removeCategory} disabled={!selectedId} className="px-4 py-2 rounded-xl border border-[#E3ECE7] text-[#687D78] disabled:opacity-40">Hapus</button><button className="px-5 py-2 rounded-xl bg-[#0F9E9A] text-white font-bold">Simpan Kategori</button></div>
            </form>
            {selectedId && <div className="border-t border-[#E3ECE7] pt-4 space-y-3"><h3 className="font-bold text-sm">Subkategori</h3><div className="space-y-1">{subcategories.filter(item => item.categoryId === selectedId).map(sub => <div key={sub.id} className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F8FAF9] border border-[#E3ECE7]"><span>{sub.name}</span><span className="flex gap-2"><button onClick={() => { setEditingSub(sub.id); setSubName(sub.name); }} className="font-bold text-[#0F9E9A]">Edit</button><button onClick={() => void removeSubcategory(sub.id)} className="text-[#687D78]"><Trash2 className="w-4 h-4" /></button></span></div>)}</div><form onSubmit={saveSubcategory} className="flex gap-2"><input required value={subName} onChange={e => setSubName(e.target.value)} placeholder="Nama subkategori" className={inputClass} /><button className="px-4 py-2 rounded-xl bg-[#0F9E9A] text-white font-bold whitespace-nowrap">{editingSub ? 'Simpan' : 'Tambah'}</button></form></div>}
          </div>
        </div>
      </div>
    </div>
  );
};
