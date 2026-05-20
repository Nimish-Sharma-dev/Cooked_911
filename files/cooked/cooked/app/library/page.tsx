'use client';

import { useState, useEffect, useRef } from 'react';
import Navbar from '@/components/Navbar';
import StickerCard from '@/components/StickerCard';
import { createClient } from '@/lib/supabase';
import { Sticker } from '@/types';
import { Search, Upload, Plus, Loader2, Sticker as StickerIcon, X } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = ['all', 'exams', 'canteen', 'fests', 'hostel', 'class', 'general'];

export default function LibraryPage() {
  const supabase              = createClient();
  const fileRef               = useRef<HTMLInputElement>(null);
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [loading, setLoad]    = useState(true);
  const [category, setCat]    = useState('all');
  const [search, setSearch]   = useState('');
  const [userId, setUserId]   = useState<string | null>(null);
  const [showUpload, setUpload] = useState(false);

  // Upload state
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreview, setPreview] = useState<string | null>(null);
  const [uploadCat, setUploadCat]   = useState('general');
  const [uploadTags, setTags]       = useState('');
  const [uploading, setUploading]   = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null));
    fetchStickers();
  }, []);

  const fetchStickers = async () => {
    setLoad(true);
    const { data } = await supabase
      .from('stickers')
      .select('*')
      .order('created_at', { ascending: false });
    setStickers(data ?? []);
    setLoad(false);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 3 * 1024 * 1024) { toast.error('Sticker must be under 3 MB'); return; }
    setUploadFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleUpload = async () => {
    if (!uploadFile || !userId) return;
    setUploading(true);
    try {
      const ext  = uploadFile.name.split('.').pop();
      const path = `stickers/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('media')
        .upload(path, uploadFile, { cacheControl: '3600' });
      if (upErr) throw upErr;
      const { data: urlData } = supabase.storage.from('media').getPublicUrl(path);

      const tags = uploadTags.split(',').map(t => t.trim()).filter(Boolean);
      const { error } = await supabase.from('stickers').insert({
        image_url: urlData.publicUrl,
        category: uploadCat,
        tags,
        created_by: userId,
      });
      if (error) throw error;
      toast.success('Sticker uploaded! 🎉');
      setUpload(false);
      setUploadFile(null);
      setPreview(null);
      setTags('');
      fetchStickers();
    } catch (err: any) {
      toast.error(err.message ?? 'Upload failed');
    }
    setUploading(false);
  };

  const handleTagUpdate = async (id: string, tags: string[]) => {
    const { error } = await supabase.from('stickers').update({ tags }).eq('id', id).eq('created_by', userId);
    if (error) toast.error('Failed to update tags');
    else {
      toast.success('Tags updated');
      setStickers(prev => prev.map(s => s.id === id ? { ...s, tags } : s));
    }
  };

  const filtered = stickers.filter(s => {
    const matchCat = category === 'all' || s.category === category || s.tags?.includes(category);
    const q = search.toLowerCase();
    const matchSearch = !q || s.category?.toLowerCase().includes(q) || s.tags?.some(t => t.toLowerCase().includes(q));
    return matchCat && matchSearch;
  });

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 pt-24 pb-12">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <StickerIcon className="w-5 h-5 text-red" />
              <span className="font-mono text-xs text-text-muted tracking-widest">STICKER LIBRARY</span>
            </div>
            <h1 className="section-title">STICKERS</h1>
            <p className="text-text-muted text-sm mt-1">Browse, send to WhatsApp, vibe.</p>
          </div>
          <button
            onClick={() => setUpload(!showUpload)}
            className="btn-primary"
          >
            <Plus className="w-4 h-4" />
            Upload
          </button>
        </div>

        {/* Upload panel */}
        {showUpload && (
          <div className="card p-5 mb-8 border-red/20 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl tracking-wider">UPLOAD STICKER</h3>
              <button onClick={() => setUpload(false)} className="text-text-muted hover:text-white transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {/* File picker */}
              {uploadPreview ? (
                <div className="relative">
                  <img src={uploadPreview} alt="preview" className="w-full rounded-lg max-h-60 object-contain bg-surface border border-border" />
                  <button
                    onClick={() => { setUploadFile(null); setPreview(null); if (fileRef.current) fileRef.current.value = ''; }}
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-bg/80 border border-border flex items-center justify-center hover:border-red transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center gap-2 py-8 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-red/40 transition-all">
                  <Upload className="w-7 h-7 text-text-muted" />
                  <span className="text-xs text-text-muted">PNG, JPG, GIF, WebP — max 3 MB</span>
                  <input type="file" accept="image/*" ref={fileRef} onChange={handleFile} className="hidden" />
                </label>
              )}

              {/* Fields */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-mono text-text-muted mb-1.5 tracking-wider">CATEGORY</label>
                  <select
                    value={uploadCat}
                    onChange={e => setUploadCat(e.target.value)}
                    className="input-field text-sm"
                  >
                    {CATEGORIES.filter(c => c !== 'all').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono text-text-muted mb-1.5 tracking-wider">TAGS (comma-separated)</label>
                  <input
                    value={uploadTags}
                    onChange={e => setTags(e.target.value)}
                    placeholder="funny, exam stress, relatable…"
                    className="input-field text-sm"
                  />
                </div>
                <button
                  onClick={handleUpload}
                  disabled={!uploadFile || uploading}
                  className="btn-primary w-full"
                >
                  {uploading ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading…</> : <><Upload className="w-4 h-4" /> Upload Sticker</>}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Search + filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="search by tag or category…"
              className="input-field pl-10"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {CATEGORIES.map(c => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`flex-shrink-0 px-3 py-2 rounded-lg text-xs font-mono transition-all ${
                  category === c
                    ? 'bg-red text-white'
                    : 'bg-surface border border-border text-text-muted hover:border-red/40 hover:text-white'
                }`}
              >
                {c.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-6 h-6 text-red animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="font-display text-3xl tracking-widest text-text-muted mb-2">EMPTY</p>
            <p className="text-text-muted text-sm">No stickers found — upload the first one!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {filtered.map(s => (
              <StickerCard
                key={s.id}
                sticker={s}
                editable={s.created_by === userId}
                onTagUpdate={handleTagUpdate}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
