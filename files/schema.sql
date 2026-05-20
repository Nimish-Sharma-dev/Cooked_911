-- ═══════════════════════════════════════════════════════════════
-- COOKED — Supabase Database Schema
-- Run this entire file in: Supabase Dashboard → SQL Editor → New query
-- ═══════════════════════════════════════════════════════════════

-- ─── Extensions ────────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ─── 1. USERS (mirror of auth.users) ───────────────────────────
create table if not exists public.users (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text,
  avatar_url  text,
  created_at  timestamptz default now()
);

alter table public.users enable row level security;

create policy "Users can view all profiles"
  on public.users for select using (true);

create policy "Users can update own profile"
  on public.users for update using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.users for insert with check (auth.uid() = id);


-- ─── 2. ANONYMOUS MEMES ────────────────────────────────────────
create table if not exists public.anonymous_memes (
  id            uuid primary key default uuid_generate_v4(),
  image_url     text,
  text_content  text,
  likes         integer default 0 not null,
  report_count  integer default 0 not null,
  created_at    timestamptz default now(),
  -- constraint: at least one of image or text
  constraint meme_has_content check (image_url is not null or text_content is not null)
);

alter table public.anonymous_memes enable row level security;

-- Anyone (even anon) can read memes
create policy "Anyone can view memes"
  on public.anonymous_memes for select using (true);

-- Only authenticated users can insert (but post is still anonymous — no user_id stored)
create policy "Authenticated users can post memes"
  on public.anonymous_memes for insert
  with check (auth.role() = 'authenticated');

-- No one can update/delete through the API directly (use RPC functions below)


-- ─── 3. MEME LIKES (tracks who liked what, for toggle) ─────────
create table if not exists public.meme_likes (
  id       uuid primary key default uuid_generate_v4(),
  meme_id  uuid references public.anonymous_memes(id) on delete cascade,
  user_id  uuid references public.users(id) on delete cascade,
  unique (meme_id, user_id)
);

alter table public.meme_likes enable row level security;

create policy "Authenticated users can manage own likes"
  on public.meme_likes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Anyone can view likes"
  on public.meme_likes for select using (true);


-- ─── 4. MEME COMMENTS ──────────────────────────────────────────
create table if not exists public.meme_comments (
  id          uuid primary key default uuid_generate_v4(),
  meme_id     uuid references public.anonymous_memes(id) on delete cascade,
  content     text not null,
  created_at  timestamptz default now()
);

alter table public.meme_comments enable row level security;

create policy "Anyone can read comments"
  on public.meme_comments for select using (true);

create policy "Authenticated users can add comments"
  on public.meme_comments for insert
  with check (auth.role() = 'authenticated');


-- ─── 5. STICKER PACKS ──────────────────────────────────────────
create table if not exists public.sticker_packs (
  id                uuid primary key default uuid_generate_v4(),
  name              text not null,
  theme             text not null,
  description       text,
  cover_image_url   text,
  created_at        timestamptz default now()
);

alter table public.sticker_packs enable row level security;

create policy "Anyone can view sticker packs"
  on public.sticker_packs for select using (true);

create policy "Authenticated users can create packs"
  on public.sticker_packs for insert
  with check (auth.role() = 'authenticated');


-- ─── 6. STICKERS ───────────────────────────────────────────────
create table if not exists public.stickers (
  id          uuid primary key default uuid_generate_v4(),
  image_url   text not null,
  category    text not null default 'general',
  tags        text[] default '{}',
  pack_id     uuid references public.sticker_packs(id) on delete set null,
  created_by  uuid references public.users(id) on delete set null,
  created_at  timestamptz default now()
);

alter table public.stickers enable row level security;

create policy "Anyone can view stickers"
  on public.stickers for select using (true);

create policy "Authenticated users can upload stickers"
  on public.stickers for insert
  with check (auth.role() = 'authenticated');

-- Creator can update their own sticker (for tag editing)
create policy "Creator can update own sticker"
  on public.stickers for update
  using (auth.uid() = created_by)
  with check (auth.uid() = created_by);

create policy "Creator can delete own sticker"
  on public.stickers for delete
  using (auth.uid() = created_by);


-- ─── 7. GAME SCORES ────────────────────────────────────────────
create table if not exists public.game_scores (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references public.users(id) on delete cascade,
  score       integer not null,
  created_at  timestamptz default now()
);

alter table public.game_scores enable row level security;

create policy "Anyone can view scores"
  on public.game_scores for select using (true);

create policy "Authenticated users can submit scores"
  on public.game_scores for insert
  with check (auth.uid() = user_id);


-- ═══════════════════════════════════════════════════════════════
-- RPC FUNCTIONS
-- ═══════════════════════════════════════════════════════════════

-- Toggle like on a meme (adds or removes a like + updates the counter)
create or replace function public.toggle_meme_like(meme_id uuid, user_id uuid)
returns void
language plpgsql security definer as $$
declare
  existing_like uuid;
begin
  select id into existing_like
    from public.meme_likes ml
   where ml.meme_id = toggle_meme_like.meme_id
     and ml.user_id = toggle_meme_like.user_id;

  if existing_like is null then
    -- Add like
    insert into public.meme_likes (meme_id, user_id)
      values (toggle_meme_like.meme_id, toggle_meme_like.user_id);
    update public.anonymous_memes
      set likes = likes + 1
      where id = toggle_meme_like.meme_id;
  else
    -- Remove like
    delete from public.meme_likes where id = existing_like;
    update public.anonymous_memes
      set likes = greatest(likes - 1, 0)
      where id = toggle_meme_like.meme_id;
  end if;
end;
$$;

-- Increment report count
create or replace function public.increment_report(meme_id uuid)
returns void
language plpgsql security definer as $$
begin
  update public.anonymous_memes
    set report_count = report_count + 1
    where id = increment_report.meme_id;
end;
$$;


-- ═══════════════════════════════════════════════════════════════
-- STORAGE BUCKETS
-- Run separately in: Dashboard → Storage → New bucket
-- Or use the commands below in the SQL editor
-- ═══════════════════════════════════════════════════════════════

-- Create a single public bucket for all media
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  5242880,  -- 5 MB max
  array['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
)
on conflict (id) do nothing;

-- Storage RLS: anyone can view public media
create policy "Public media is viewable by everyone"
  on storage.objects for select
  using (bucket_id = 'media');

-- Only authenticated users can upload
create policy "Authenticated users can upload media"
  on storage.objects for insert
  with check (bucket_id = 'media' and auth.role() = 'authenticated');

-- Users can only delete their own uploads
create policy "Users can delete own uploads"
  on storage.objects for delete
  using (bucket_id = 'media' and auth.uid()::text = (storage.foldername(name))[2]);


-- ═══════════════════════════════════════════════════════════════
-- SEED DATA — Sample sticker packs (optional, run separately)
-- ═══════════════════════════════════════════════════════════════

-- Uncomment to insert sample packs:
/*
insert into public.sticker_packs (name, theme, description)
values
  ('Exam Stress Pack',   'exams',   'For when the syllabus hits different at 2am'),
  ('Canteen Chaos Pack', 'canteen', 'Queue drama, cold food, eternal suffering'),
  ('Fest Vibes Pack',    'fests',   'Annual fest energy: all hype, no sleep');
*/
