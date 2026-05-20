'use client';

import { useState, useEffect, useRef } from 'react';
import Navbar from '@/components/Navbar';
import Leaderboard from '@/components/Leaderboard';
import { createClient } from '@/lib/supabase';
import { GameScore } from '@/types';
import { Gamepad2, Trophy, Save, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function GamePage() {
  const supabase                = createClient();
  const [scores, setScores]     = useState<GameScore[]>([]);
  const [loadingScores, setLS]  = useState(true);
  const [user, setUser]         = useState<{ id: string; full_name?: string; avatar_url?: string } | null>(null);
  const [manualScore, setScore] = useState('');
  const [saving, setSaving]     = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser({
          id: data.user.id,
          full_name: data.user.user_metadata?.full_name,
          avatar_url: data.user.user_metadata?.avatar_url,
        });
      }
    });
    fetchScores();

    // Listen for score message from embedded game
    const handler = (e: MessageEvent) => {
      if (e.data?.type === 'GAME_SCORE' && typeof e.data.score === 'number') {
        saveScore(e.data.score);
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  const fetchScores = async () => {
    setLS(true);
    const { data } = await supabase
      .from('game_scores')
      .select(`
        id, score, created_at, user_id,
        users ( full_name, avatar_url )
      `)
      .order('score', { ascending: false })
      .limit(10);

    // Flatten the join
    const formatted: GameScore[] = (data ?? []).map((row: any) => ({
      id: row.id,
      user_id: row.user_id,
      score: row.score,
      created_at: row.created_at,
      user: row.users ?? undefined,
    }));
    setScores(formatted);
    setLS(false);
  };

  const saveScore = async (score: number) => {
    const { data: { user: u } } = await supabase.auth.getUser();
    if (!u) { toast.error('Sign in to save your score'); return; }
    setSaving(true);
    const { error } = await supabase.from('game_scores').insert({ user_id: u.id, score });
    if (error) toast.error('Could not save score');
    else {
      toast.success(`Score ${score.toLocaleString()} saved! 🎮`);
      fetchScores();
    }
    setSaving(false);
  };

  const handleManualSave = () => {
    const n = parseInt(manualScore, 10);
    if (isNaN(n) || n < 0) { toast.error('Enter a valid score'); return; }
    saveScore(n);
    setScore('');
  };

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 pt-24 pb-12">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-1">
            <Gamepad2 className="w-5 h-5 text-red" />
            <span className="font-mono text-xs text-text-muted tracking-widest">ARCADE</span>
          </div>
          <h1 className="section-title">GAME</h1>
          <p className="text-text-muted text-sm mt-1">
            Play, flex, top the board.
          </p>
        </div>

        <div className="grid lg:grid-cols-[1fr_320px] gap-6">
          {/* Game iframe */}
          <div className="space-y-4">
            <div className="card overflow-hidden">
              <div className="border-b border-border px-4 py-3 flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red/60" />
                  <div className="w-3 h-3 rounded-full bg-amber/60" />
                  <div className="w-3 h-3 rounded-full bg-teal/60" />
                </div>
                <span className="font-mono text-xs text-text-muted ml-2">game.exe</span>
              </div>
              {/*
                ══════════════════════════════════════════════════════
                GAME IFRAME — Replace src with your actual game path
                
                Option 1: Local game file in /public folder
                  src="/game/index.html"
                
                Option 2: GitHub Pages URL
                  src="https://yourusername.github.io/your-game/"
                
                To send score automatically from your game, add this
                to your game's JS when the game ends:
                  window.parent.postMessage({ type: 'GAME_SCORE', score: yourScore }, '*');
                ══════════════════════════════════════════════════════
              */}
              <iframe
                src="/game/index.html"
                className="w-full"
                style={{ height: '560px', border: 'none' }}
                title="COOKED Game"
                allow="autoplay; fullscreen"
              />
            </div>

            {/* Manual score save (fallback if postMessage not set up) */}
            <div className="card p-4">
              <p className="text-xs font-mono text-text-muted mb-3 tracking-wider">
                MANUAL SCORE SAVE — enter your score after the game ends
              </p>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={manualScore}
                  onChange={e => setScore(e.target.value)}
                  placeholder="your score"
                  className="input-field text-sm flex-1"
                  min="0"
                />
                <button
                  onClick={handleManualSave}
                  disabled={!manualScore || saving || !user}
                  className="btn-primary disabled:opacity-40"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <><Save className="w-4 h-4" /> Save</>
                  )}
                </button>
              </div>
              {!user && (
                <p className="text-text-muted text-xs mt-2 font-mono">
                  ⚠ You must be signed in to save scores
                </p>
              )}
            </div>
          </div>

          {/* Leaderboard */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber" />
              <span className="font-mono text-xs text-text-muted tracking-widest">TOP 10</span>
            </div>
            {loadingScores ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="w-5 h-5 text-red animate-spin" />
              </div>
            ) : (
              <Leaderboard scores={scores} />
            )}
            {user && (
              <div className="card p-3 flex items-center gap-3">
                <span className="text-xl">🎮</span>
                <div>
                  <p className="text-xs text-text-muted font-mono">PLAYING AS</p>
                  <p className="text-sm text-white font-medium">{user.full_name}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
