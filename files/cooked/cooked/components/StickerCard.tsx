'use client';

import { useState } from 'react';
import Image from 'next/image';
import { MessageCircle, Loader2, Tag } from 'lucide-react';
import { Sticker } from '@/types';
import toast from 'react-hot-toast';

export default function StickerCard({
  sticker,
  editable = false,
  onTagUpdate,
}: {
  sticker: Sticker;
  editable?: boolean;
  onTagUpdate?: (id: string, tags: string[]) => void;
}) {
  const [sending, setSending]       = useState(false);
  const [phone, setPhone]           = useState('');
  const [showPhone, setShowPhone]   = useState(false);
  const [editingTags, setEditTags]  = useState(false);
  const [tagInput, setTagInput]     = useState(sticker.tags?.join(', ') ?? '');

  const sendToWhatsApp = async () => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length < 10) {
      toast.error('Enter a valid phone number with country code');
      return;
    }
    setSending(true);
    try {
      const res = await fetch('/api/whatsapp/send-sticker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleaned, sticker_id: sticker.id }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Sticker sent to WhatsApp! 🔥');
        setShowPhone(false);
        setPhone('');
      } else {
        toast.error(data.error ?? 'Failed to send sticker');
      }
    } catch {
      toast.error('Network error — try again');
    }
    setSending(false);
  };

  const saveTags = async () => {
    const tags = tagInput.split(',').map(t => t.trim()).filter(Boolean);
    onTagUpdate?.(sticker.id, tags);
    setEditTags(false);
  };

  return (
    <div className="card card-hover group">
      {/* Image */}
      <div className="relative aspect-square bg-surface overflow-hidden">
        <Image
          src={sticker.image_url}
          alt="sticker"
          fill
          className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
          sizes="(max-width: 768px) 50vw, 25vw"
        />
      </div>

      {/* Body */}
      <div className="p-3 space-y-2">
        {/* Tags */}
        <div className="flex flex-wrap gap-1">
          {sticker.tags?.slice(0, 3).map(tag => (
            <span key={tag} className="tag">{tag}</span>
          ))}
          {sticker.category && !sticker.tags?.includes(sticker.category) && (
            <span className="tag">{sticker.category}</span>
          )}
        </div>

        {/* Edit tags */}
        {editable && (
          editingTags ? (
            <div className="flex gap-1">
              <input
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                className="input-field text-xs py-1.5 flex-1"
                placeholder="tag1, tag2, tag3"
              />
              <button onClick={saveTags} className="btn-primary text-xs px-2 py-1.5">
                Save
              </button>
            </div>
          ) : (
            <button
              onClick={() => setEditTags(true)}
              className="flex items-center gap-1 text-text-muted hover:text-amber text-xs transition-colors"
            >
              <Tag className="w-3 h-3" />
              <span>edit tags</span>
            </button>
          )
        )}

        {/* WhatsApp send */}
        {showPhone ? (
          <div className="space-y-2">
            <input
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="+91 9876543210"
              className="input-field text-xs py-2"
            />
            <div className="flex gap-2">
              <button
                onClick={sendToWhatsApp}
                disabled={sending}
                className="btn-primary text-xs py-1.5 flex-1"
              >
                {sending ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  'Send 💬'
                )}
              </button>
              <button
                onClick={() => setShowPhone(false)}
                className="btn-ghost text-xs py-1.5 px-3"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowPhone(true)}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-border text-text-secondary hover:border-green-500/50 hover:text-green-400 hover:bg-green-500/5 text-xs font-medium transition-all"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Send to WhatsApp
          </button>
        )}
      </div>
    </div>
  );
}
