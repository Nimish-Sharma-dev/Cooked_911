'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Heart, MessageCircle, Flag, ChevronDown, ChevronUp, Send } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { Meme, MemeComment } from '@/types';
import toast from 'react-hot-toast';

export default function MemeCard({ meme, onLike }: { meme: Meme; onLike: (id: string) => void }) {
  const supabase = createClient();
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments]         = useState<MemeComment[]>([]);
  const [commentText, setCommentText]   = useState('');
  const [loadingComments, setLoading]   = useState(false);
  const [reported, setReported]         = useState(false);

  const loadComments = async () => {
    if (showComments) { setShowComments(false); return; }
    setLoading(true);
    const { data } = await supabase
      .from('meme_comments')
      .select('*')
      .eq('meme_id', meme.id)
      .order('created_at', { ascending: true });
    setComments(data ?? []);
    setLoading(false);
    setShowComments(true);
  };

  const addComment = async () => {
    const text = commentText.trim();
    if (!text) return;
    const { data, error } = await supabase
      .from('meme_comments')
      .insert({ meme_id: meme.id, content: text })
      .select()
      .single();
    if (error) { toast.error('Could not post comment'); return; }
    setComments(prev => [...prev, data]);
    setCommentText('');
  };

  const handleReport = async () => {
    if (reported) return;
    await supabase.rpc('increment_report', { meme_id: meme.id });
    setReported(true);
    toast.success('Reported — thanks for keeping it clean');
  };

  const timeAgo = (ts: string) => {
    const diff = Date.now() - new Date(ts).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1)   return 'just now';
    if (m < 60)  return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24)  return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };

  return (
    <div className="card card-hover animate-slide-up">
      {/* Content */}
      {meme.image_url && (
        <div className="relative w-full aspect-square bg-surface">
          <Image
            src={meme.image_url}
            alt="meme"
            fill
            className="object-contain"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
      )}
      {meme.text_content && (
        <div className="p-5 bg-surface">
          <p className="text-white font-body text-base leading-relaxed whitespace-pre-wrap">
            {meme.text_content}
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="px-4 py-3 border-t border-border flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Like */}
          <button
            onClick={() => onLike(meme.id)}
            className={`flex items-center gap-1.5 text-sm transition-colors ${
              meme.user_has_liked ? 'text-red' : 'text-text-muted hover:text-red'
            }`}
          >
            <Heart
              className="w-4 h-4"
              fill={meme.user_has_liked ? 'currentColor' : 'none'}
            />
            <span className="font-mono text-xs">{meme.likes}</span>
          </button>

          {/* Comments */}
          <button
            onClick={loadComments}
            className="flex items-center gap-1.5 text-sm text-text-muted hover:text-white transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="font-mono text-xs">
              {showComments ? 'hide' : 'comments'}
            </span>
            {showComments ? (
              <ChevronUp className="w-3 h-3" />
            ) : (
              <ChevronDown className="w-3 h-3" />
            )}
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] text-text-muted">
            ANON · {timeAgo(meme.created_at)}
          </span>
          <button
            onClick={handleReport}
            className={`transition-colors ${
              reported ? 'text-amber' : 'text-text-muted hover:text-red'
            }`}
            title="Report"
          >
            <Flag className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Comments section */}
      {showComments && (
        <div className="border-t border-border bg-surface px-4 py-3 space-y-3 animate-fade-in">
          {loadingComments && (
            <p className="text-text-muted text-xs font-mono text-center py-2">loading…</p>
          )}
          {comments.length === 0 && !loadingComments && (
            <p className="text-text-muted text-xs font-mono text-center py-2">no comments yet — be first</p>
          )}
          {comments.map(c => (
            <div key={c.id} className="flex gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-red mt-2 flex-shrink-0" />
              <div>
                <p className="text-text-secondary text-sm leading-relaxed">{c.content}</p>
                <p className="font-mono text-[10px] text-text-muted mt-0.5">{timeAgo(c.created_at)} · anon</p>
              </div>
            </div>
          ))}

          {/* Add comment */}
          <div className="flex gap-2 pt-1">
            <input
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addComment()}
              placeholder="drop a comment anonymously…"
              className="input-field text-xs py-2 flex-1"
              maxLength={280}
            />
            <button
              onClick={addComment}
              disabled={!commentText.trim()}
              className="btn-primary px-3 py-2 disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
