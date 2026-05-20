'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Flame, Chrome } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/api/auth/callback`,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    });
    if (error) {
      toast.error('Sign-in failed. Try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* ── Left panel: branding + form ── */}
      <div className="flex-1 flex flex-col justify-center items-center px-8 py-12 relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-red/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="w-full max-w-sm relative z-10 animate-slide-up">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-red-dim border border-red/30 flex items-center justify-center">
              <Flame className="w-5 h-5 text-red" />
            </div>
            <span className="font-display text-4xl tracking-[0.2em] text-flicker">COOKED</span>
          </div>

          {/* Headline */}
          <h1 className="font-display text-5xl sm:text-6xl tracking-wider leading-none mb-3">
            WELCOME<br />
            <span className="text-gradient-red">BACK.</span>
          </h1>
          <p className="text-text-secondary text-sm mb-10 font-body">
            The unofficial college chaos hub. Sign in to post memes,
            grab stickers & flex on the leaderboard.
          </p>

          {/* Sign in button */}
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-surface border border-border rounded-xl text-white font-semibold text-sm
                       hover:border-red/50 hover:bg-card transition-all duration-200 active:scale-98 disabled:opacity-60 disabled:cursor-not-allowed group"
          >
            <Chrome className="w-5 h-5 text-text-secondary group-hover:text-red transition-colors" />
            {loading ? (
              <span className="text-text-secondary">Redirecting...</span>
            ) : (
              <span>Continue with Google</span>
            )}
          </button>

          <p className="mt-6 text-text-muted text-xs text-center leading-relaxed">
            By signing in, your meme posts remain{' '}
            <span className="text-red">completely anonymous</span>.<br />
            No one knows it was you.
          </p>
        </div>

        {/* Decorative corner text */}
        <div className="absolute bottom-6 left-6 font-mono text-[10px] text-text-muted tracking-widest opacity-40">
          COOKED © {new Date().getFullYear()}
        </div>
      </div>

      {/* ── Right panel: custom image ── */}
      <div className="hidden lg:flex w-[45%] relative bg-surface border-l border-border flex-col items-center justify-center overflow-hidden">
        {/* Top-left scanline effect */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.04) 2px, rgba(0,0,0,0.04) 4px)',
          }}
        />

        {/* Glow */}
        <div className="absolute inset-0 bg-red-glow pointer-events-none" />

        {/* 
          ─────────────────────────────────────────────────────────────────
          CUSTOM IMAGE SLOT
          Replace this placeholder with your actual image.
          Drop your image into /public/ and update the src below.
          ─────────────────────────────────────────────────────────────────
        */}
        <div className="relative z-10 flex flex-col items-center gap-6 px-12 text-center">
          <div className="w-48 h-48 rounded-2xl border-2 border-red/30 bg-red-dim flex items-center justify-center glow-red">
            {/* Replace with: <Image src="/your-mascot.png" alt="mascot" width={192} height={192} className="rounded-2xl object-cover" /> */}
            <div className="text-center">
              <Flame className="w-16 h-16 text-red mx-auto mb-2 opacity-80" />
              <p className="font-mono text-xs text-red/60 tracking-widest">ADD YOUR IMAGE HERE</p>
            </div>
          </div>

          <div>
            <h2 className="font-display text-3xl tracking-widest text-white mb-2">GET COOKED</h2>
            <p className="text-text-muted text-sm leading-relaxed max-w-xs">
              Memes. Stickers. Games. <br />
              <span className="text-amber">Pure college chaos.</span>
            </p>
          </div>

          {/* Stats */}
          <div className="flex gap-6 mt-4">
            {[
              { label: 'MEMES', val: '∞' },
              { label: 'STICKERS', val: '🔥' },
              { label: 'VIBES', val: '100' },
            ].map(({ label, val }) => (
              <div key={label} className="text-center">
                <div className="font-display text-2xl text-red">{val}</div>
                <div className="font-mono text-[10px] text-text-muted tracking-widest mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom badge */}
        <div className="absolute bottom-6 right-6 font-mono text-[10px] text-text-muted tracking-widest opacity-40 rotate-90 origin-bottom-right">
          EST. 2024
        </div>
      </div>
    </div>
  );
}
