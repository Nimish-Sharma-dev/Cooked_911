'use client';

import { useState, useEffect, useRef } from 'react';
import Navbar from '@/components/Navbar';
import MemeCard from '@/components/MemeCard';
import { createClient } from '@/lib/supabase';
import { Meme } from '@/types';
import { Upload, Type, Image as ImageIcon, Loader2, X, Flame } from 'lucide-react';
import toast from 'react-hot-toast';

type PostMode = 'image' | 'text';

export default function MemesPage() {
  const supabase            = createClient();
  const fileRef             = useRef<HTMLInputElement>(null);
  const [memes, setMemes]   = useState<Meme[]>([]);
  const [loading, setLoad]  = useState(true);
  const [posting, setPost]  = useState(false);
  const [mode, setMode]     = useState<PostMode>('image');
  const [text, setText]     = useState('');
  const [file, setFile]     = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null));
    fetchMemes();
  }, []);

  const fetchMemes = async () => {
    setLoad(true);
    const { data } = await supabase
      .from('anonymous_memes')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    setMemes(data ?? []);
    setLoad(false);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { toast.error('Image must be under 5 MB'); return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const clearFile = () => {
    setFile(null);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const postMeme = async () => {
    if (mode === 'image' && !file)   { toast.error('Pick an image first'); return; }
    if (mode === 'text' && !text.trim()) { toast.error('Write something first'); return; }

    setPost(true);
    try {
      let image_url: string | null = null;

      if (mode === 'image' && file) {
        const ext  = file.name.split('.').pop();
        const path = `memes/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from('media')
          .upload(path, file, { cacheControl: '3600' });
        if (upErr) throw upErr;
        const { data: urlData } = supabase.storage.from('media').getPublicUrl(path);
        image_url = urlData.publicUrl;
      }

      const { error } = await supabase.from('anonymous_memes').insert({
        image_url,
        text_content: mode === 'text' ? text.trim() : null,
        likes: 0,
        report_count: 0,
      });
      if (error) throw error;

      toast.success('Meme posted anonymously 🔥');
      setText('');
      clearFile();
      fetchMemes();
    } catch (err: any) {
      toast.error(err.message ?? 'Failed to post meme');
    }
    setPost(false);
  };

  const handleLike = async (id: string) => {
    if (!userId) { toast.error('Sign in to like'); return; }
    await supabase.rpc('toggle_meme_like', { meme_id: id, user_id: userId });
    // Optimistic update
    setMemes(prev =>
      prev.map(m =>
        m.id === id
          ? { ...m, likes: m.user_has_liked ? m.likes - 1 : m.likes + 1, user_has_liked: !m.user_has_liked }
          : m
      )
    );
  };

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 pt-24 pb-12">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-1">
            <Flame className="w-5 h-5 text-red" />
            <span className="font-mono text-xs text-text-muted tracking-widest">ANONYMOUS FEED</span>
          </div>
          <h1 className="section-title">MEMES</h1>
          <p className="text-text-muted text-sm mt-1">
            Post anything. Nobody knows it was you.
          </p>
        </div>

        {/* Post composer */}
        <div className="card p-5 mb-8 border-red/20 hover:border-red/40 transition-colors">
          {/* Mode toggle */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setMode('image')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                mode === 'image'
                  ? 'bg-red-dim text-red border border-red/30'
                  : 'text-text-muted hover:text-white border border-transparent'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Image
            </button>
            <button
              onClick={() => setMode('text')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                mode === 'text'
                  ? 'bg-red-dim text-red border border-red/30'
                  : 'text-text-muted hover:text-white border border-transparent'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              Text
            </button>
          </div>

          {mode === 'image' ? (
            preview ? (
              <div className="relative">
                <img src={preview} alt="preview" className="w-full rounded-lg max-h-80 object-contain bg-surface" />
                <button
                  onClick={clearFile}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-bg/80 border border-border flex items-center justify-center hover:border-red transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <label
                htmlFor="meme-upload"
                className="flex flex-col items-center justify-center gap-3 py-10 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-red/40 hover:bg-red-dim/20 transition-all"
              >
                <Upload className="w-8 h-8 text-text-muted" />
                <div className="text-center">
                  <p className="text-white text-sm font-medium">Drop your meme here</p>
                  <p className="text-text-muted text-xs mt-0.5">PNG, JPG, GIF — max 5 MB</p>
                </div>
                <input
                  id="meme-upload"
                  type="file"
                  accept="image/*"
                  ref={fileRef}
                  onChange={handleFile}
                  className="hidden"
                />
              </label>
            )
          ) : (
            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="type your meme… hot takes, shayaris, roasts, anything"
              className="input-field min-h-[120px] resize-none"
              maxLength={500}
            />
          )}

          <div className="flex items-center justify-between mt-4">
            <span className="font-mono text-[10px] text-text-muted">
              🕵️ 100% anonymous — no name, no trace
            </span>
            <button
              onClick={postMeme}
              disabled={posting}
              className="btn-primary"
            >
              {posting ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Posting…</>
              ) : (
                <><Flame className="w-4 h-4" /> Post Meme</>
              )}
            </button>
          </div>
        </div>

        {/* Feed */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-6 h-6 text-red animate-spin" />
          </div>
        ) : memes.length === 0 ? (
          <div className="text-center py-20">
            <p className="font-display text-3xl tracking-widest text-text-muted mb-2">NOTHING YET</p>
            <p className="text-text-muted text-sm">Be the first to post something cooked</p>
          </div>
        ) : (
          <div className="space-y-4">
            {memes.map(meme => (
              <MemeCard key={meme.id} meme={meme} onLike={handleLike} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
