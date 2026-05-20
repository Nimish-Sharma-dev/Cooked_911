'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import StickerPackCard from '@/components/StickerPackCard';
import { createClient } from '@/lib/supabase';
import { StickerPack } from '@/types';
import { ShoppingBag, Loader2 } from 'lucide-react';

export default function MarketplacePage() {
  const supabase           = createClient();
  const [packs, setPacks]  = useState<StickerPack[]>([]);
  const [loading, setLoad] = useState(true);

  useEffect(() => {
    const fetchPacks = async () => {
      setLoad(true);
      // Fetch packs with their stickers
      const { data: packsData } = await supabase
        .from('sticker_packs')
        .select('*')
        .order('created_at', { ascending: false });

      if (!packsData) { setLoad(false); return; }

      // Fetch stickers for each pack
      const packsWithStickers = await Promise.all(
        packsData.map(async (pack) => {
          const { data: stickers } = await supabase
            .from('stickers')
            .select('*')
            .eq('pack_id', pack.id)
            .limit(8);
          return {
            ...pack,
            sticker_count: stickers?.length ?? 0,
            stickers: stickers ?? [],
          };
        })
      );

      setPacks(packsWithStickers);
      setLoad(false);
    };
    fetchPacks();
  }, []);

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 pt-24 pb-12">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-1">
            <ShoppingBag className="w-5 h-5 text-red" />
            <span className="font-mono text-xs text-text-muted tracking-widest">STICKER MARKETPLACE</span>
          </div>
          <h1 className="section-title">PACKS</h1>
          <p className="text-text-muted text-sm mt-1">
            Curated sticker packs for every college situation. Free. Just WhatsApp.
          </p>
        </div>

        {/* Info banner */}
        <div className="flex items-start gap-3 p-4 bg-surface border border-border rounded-xl mb-8">
          <span className="text-2xl">💬</span>
          <div>
            <p className="text-white text-sm font-medium">How it works</p>
            <p className="text-text-muted text-xs mt-0.5 leading-relaxed">
              Click <span className="text-red">"Send Pack to WhatsApp"</span> → enter your number →
              our bot sends all stickers directly to your WhatsApp → save them from the chat.
              Completely free, no downloads needed.
            </p>
          </div>
        </div>

        {/* Packs grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-6 h-6 text-red animate-spin" />
          </div>
        ) : packs.length === 0 ? (
          <div className="text-center py-20">
            <p className="font-display text-3xl tracking-widest text-text-muted mb-2">COMING SOON</p>
            <p className="text-text-muted text-sm">Packs are being assembled. Check back soon!</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {packs.map(pack => (
              <StickerPackCard key={pack.id} pack={pack} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
