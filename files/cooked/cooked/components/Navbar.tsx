'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Image from 'next/image';
import { createClient } from '@/lib/supabase';
import {
  Flame, ImageIcon, Sticker, ShoppingBag,
  Gamepad2, CalendarCheck, LogOut, Menu, X
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/memes',            label: 'MEMES',      icon: ImageIcon   },
  { href: '/library',          label: 'STICKERS',   icon: Sticker     },
  { href: '/marketplace',      label: 'PACKS',      icon: ShoppingBag },
  { href: '/game',             label: 'GAME',       icon: Gamepad2    },
  { href: '/free-attendance',  label: 'ATTENDANCE', icon: CalendarCheck },
];

export default function Navbar() {
  const pathname   = usePathname();
  const router     = useRouter();
  const supabase   = createClient();
  const [user, setUser]         = useState<{ avatar_url?: string; full_name?: string } | null>(null);
  const [mobileOpen, setMobile] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser({
          avatar_url: data.user.user_metadata?.avatar_url,
          full_name:  data.user.user_metadata?.full_name,
        });
      }
    });
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-bg/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/memes" className="flex items-center gap-2 group">
            <Flame className="w-5 h-5 text-red group-hover:animate-pulse transition-all" />
            <span className="font-display text-2xl tracking-[0.15em] text-flicker">
              COOKED
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map(({ href, label }) => {
              const active = pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`nav-link ${active ? 'active text-white' : ''}`}
                >
                  <span className="font-mono text-xs tracking-widest">{label}</span>
                  {active && (
                    <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-red rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* User section */}
          <div className="hidden md:flex items-center gap-3">
            {user && (
              <>
                {user.avatar_url ? (
                  <Image
                    src={user.avatar_url}
                    alt={user.full_name ?? 'User'}
                    width={32}
                    height={32}
                    className="rounded-full border border-border"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-red-dim border border-red/30 flex items-center justify-center">
                    <span className="text-red text-xs font-bold">
                      {user.full_name?.[0] ?? '?'}
                    </span>
                  </div>
                )}
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-1.5 text-text-muted hover:text-red transition-colors text-sm"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="font-mono text-xs">EXIT</span>
                </button>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-text-secondary hover:text-white transition-colors"
            onClick={() => setMobile(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-bg/95 backdrop-blur-xl flex flex-col pt-20 px-6 md:hidden animate-fade-in">
          <nav className="flex flex-col gap-2">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobile(false)}
                  className={`flex items-center gap-4 px-4 py-4 rounded-xl transition-all ${
                    active
                      ? 'bg-red-dim border border-red/30 text-red'
                      : 'text-text-secondary hover:text-white hover:bg-surface'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-display text-xl tracking-widest">{label}</span>
                </Link>
              );
            })}
          </nav>
          {user && (
            <div className="mt-auto pb-8 border-t border-border pt-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {user.avatar_url && (
                  <Image
                    src={user.avatar_url}
                    alt={user.full_name ?? 'User'}
                    width={40}
                    height={40}
                    className="rounded-full border border-border"
                  />
                )}
                <span className="text-sm text-text-secondary">{user.full_name}</span>
              </div>
              <button onClick={handleSignOut} className="btn-ghost text-xs">
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
