'use client';

import { useState } from 'react';
import Image from 'next/image';
import { MessageCircle, Loader2, Package, ChevronDown } from 'lucide-react';
import { StickerPack } from '@/types';
import toast from 'react-hot-toast';

export default function StickerPackCard({ pack }: { pack: StickerPack }) {
  const [sending, setSending]     = useState(false);
  const [phone, setPhone]         = useState('');
  const [showPhone, setShowPhone] = useState(false);
  const [expanded, setExpanded]   = useState(false);

  const sendPackToWhatsApp = async () => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length < 10) {
      toast.error('Enter a valid phone number with country code');
      return;
    }
    setSending(true);
    try {
      const res = await fetch('/api/whatsapp/send-pack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleaned, pack_id: pack.id }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`Pack "${pack.name}" sent! Check your WhatsApp 🎉`);
        setShowPhone(false);
        setPhone('');
      } else {
        toast.error(data.error ?? 'Failed to send pack');
      }
    } catch {
      toast.error('Network error — try again');
    }
    setSending(false);
  };

  return (
    <div className="card card-hover">
      {/* Cover */}
      <div className="relative h-40 bg-surface overflow-hidden">
        {pack.cover_image_url ? (
          <Image
            src={pack.cover_image_url}
            alt={pack.name}
            fill
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <Package className="w-10 h-10 text-text-muted" />
          </div>
        )}
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
        {/* Sticker count badge */}
        <div className="absolute top-3 right-3 tag">
          {pack.sticker_count} stickers
        </div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-display text-xl tracking-wider text-white">{pack.name}</h3>
          {pack.description && (
            <p className="text-text-muted text-xs mt-1 leading-relaxed">{pack.description}</p>
          )}
          <span className="tag mt-2 inline-block">{pack.theme}</span>
        </div>

        {/* Preview stickers */}
        {pack.stickers && pack.stickers.length > 0 && (
          <>
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1.5 text-text-muted hover:text-white text-xs transition-colors"
            >
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
              {expanded ? 'Hide preview' : 'Preview stickers'}
            </button>
            {expanded && (
              <div className="grid grid-cols-4 gap-1.5 animate-fade-in">
                {pack.stickers.slice(0, 8).map(s => (
                  <div key={s.id} className="aspect-square bg-surface rounded-lg overflow-hidden border border-border">
                    <Image
                      src={s.image_url}
                      alt="sticker"
                      width={80}
                      height={80}
                      className="w-full h-full object-contain p-1"
                    />
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* CTA */}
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
                onClick={sendPackToWhatsApp}
                disabled={sending}
                className="btn-primary text-xs py-2 flex-1"
              >
                {sending ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Sending pack…
                  </>
                ) : (
                  'Send Pack 🚀'
                )}
              </button>
              <button
                onClick={() => setShowPhone(false)}
                className="btn-ghost text-xs py-2 px-3"
              >
                Cancel
              </button>
            </div>
            <p className="text-text-muted text-[10px] font-mono text-center">
              All {pack.sticker_count} stickers will be sent to your WhatsApp
            </p>
          </div>
        ) : (
          <button
            onClick={() => setShowPhone(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-border text-text-secondary hover:border-green-500/50 hover:text-green-400 hover:bg-green-500/5 text-sm font-medium transition-all"
          >
            <MessageCircle className="w-4 h-4" />
            Send Pack to WhatsApp
          </button>
        )}
      </div>
    </div>
  );
}
