import Image from 'next/image';
import { Trophy, Medal } from 'lucide-react';
import { GameScore } from '@/types';

export default function Leaderboard({ scores }: { scores: GameScore[] }) {
  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="card">
      <div className="p-4 border-b border-border flex items-center gap-2">
        <Trophy className="w-4 h-4 text-amber" />
        <h3 className="font-display text-xl tracking-wider">LEADERBOARD</h3>
      </div>
      <div className="divide-y divide-border">
        {scores.length === 0 && (
          <p className="py-8 text-center text-text-muted text-sm font-mono">
            no scores yet — be the first!
          </p>
        )}
        {scores.map((s, i) => (
          <div
            key={s.id}
            className={`flex items-center gap-3 px-4 py-3 transition-colors ${
              i === 0 ? 'bg-amber/5' : 'hover:bg-surface'
            }`}
          >
            {/* Rank */}
            <div className="w-8 text-center">
              {i < 3 ? (
                <span className="text-lg">{medals[i]}</span>
              ) : (
                <span className="font-mono text-sm text-text-muted">#{i + 1}</span>
              )}
            </div>

            {/* Avatar */}
            {s.user?.avatar_url ? (
              <Image
                src={s.user.avatar_url}
                alt={s.user.full_name ?? 'Player'}
                width={32}
                height={32}
                className="rounded-full border border-border"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-red-dim border border-red/20 flex items-center justify-center">
                <span className="text-red text-xs font-bold">
                  {s.user?.full_name?.[0] ?? '?'}
                </span>
              </div>
            )}

            {/* Name */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {s.user?.full_name ?? 'Anonymous'}
              </p>
            </div>

            {/* Score */}
            <div className={`font-mono text-sm font-bold tabular-nums ${
              i === 0 ? 'text-amber' : i === 1 ? 'text-text-secondary' : i === 2 ? 'text-amber/60' : 'text-text-muted'
            }`}>
              {s.score.toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
