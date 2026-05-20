# 🔥 COOKED — Complete Setup Guide

> Everything you need to go from code to live site.

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Clone & Install](#2-clone--install)
3. [Supabase Setup](#3-supabase-setup)
4. [Google Auth Setup](#4-google-auth-setup)
5. [WhatsApp Business API Setup](#5-whatsapp-business-api-setup)
6. [Environment Variables](#6-environment-variables)
7. [Add Your Game](#7-add-your-game)
8. [Add Your Custom Images](#8-add-your-custom-images)
9. [Run Locally](#9-run-locally)
10. [Deploy to Vercel](#10-deploy-to-vercel)
11. [Post-Deploy Checklist](#11-post-deploy-checklist)
12. [Troubleshooting](#12-troubleshooting)

---

## 1. Prerequisites

Make sure you have the following installed:

| Tool | Version | Install |
|------|---------|---------|
| Node.js | ≥ 18.x | https://nodejs.org |
| npm | ≥ 9.x | comes with Node |
| Git | latest | https://git-scm.com |

Accounts you'll need:
- [Supabase](https://supabase.com) (free tier is fine)
- [Google Cloud Console](https://console.cloud.google.com) (for OAuth)
- [Meta Developer Account](https://developers.facebook.com) (for WhatsApp API)
- [Vercel](https://vercel.com) (for deployment, free tier is fine)

---

## 2. Clone & Install

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/cooked.git
cd cooked

# Install dependencies
npm install

# Copy environment variables template
cp .env.local.example .env.local
```

---

## 3. Supabase Setup

### 3a. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → **New project**
2. Choose a name (e.g. `cooked`), set a strong database password, pick a region close to your users
3. Wait ~2 minutes for the project to provision

### 3b. Get your API keys

1. In your Supabase project → **Settings → API**
2. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 3c. Run the database schema

1. In your Supabase project → **SQL Editor → New query**
2. Open the file `supabase/schema.sql` from this repo
3. Paste the entire contents into the editor
4. Click **Run**

> ✅ This creates all tables, RLS policies, RPC functions, and the storage bucket in one shot.

### 3d. Enable Email confirmation (optional but recommended)

1. **Authentication → Settings**
2. Set "Confirm email" to OFF for easier testing
3. You can turn it back ON for production

---

## 4. Google Auth Setup

### 4a. Create Google OAuth credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project (or use an existing one)
3. Navigate to **APIs & Services → Credentials**
4. Click **Create Credentials → OAuth Client ID**
5. Application type: **Web application**
6. Add Authorized redirect URIs:
   ```
   https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback
   http://localhost:3000/api/auth/callback
   https://your-vercel-domain.vercel.app/api/auth/callback
   ```
7. Copy the **Client ID** and **Client Secret**

### 4b. Add Google provider to Supabase

1. In Supabase → **Authentication → Providers → Google**
2. Toggle **Enable** to ON
3. Paste your **Client ID** and **Client Secret**
4. Save

> ✅ Google login is now wired up. The app will redirect users after login automatically.

---

## 5. WhatsApp Business API Setup

> This is the most involved step. Take it slow.

### 5a. Create a Meta App

1. Go to [developers.facebook.com](https://developers.facebook.com)
2. Click **My Apps → Create App**
3. Choose **Business** type
4. Fill in app name (e.g. `COOKED Bot`)

### 5b. Add WhatsApp product

1. In your app dashboard → **Add Product → WhatsApp → Set Up**
2. You'll see the **WhatsApp → API Setup** page

### 5c. Get a test phone number

1. Under **API Setup**, Meta gives you a free test phone number
2. Add your personal WhatsApp number as a **recipient** (for testing)
3. Copy the **Phone Number ID** → `WHATSAPP_PHONE_NUMBER_ID`

### 5d. Generate an access token

1. On the same **API Setup** page, copy the **Temporary access token**
   - ⚠️ This expires in 24h — good for testing only
2. For **production**: Go to **System Users** in Meta Business Manager → generate a **permanent token** with `whatsapp_business_messaging` permission
3. Paste into `WHATSAPP_ACCESS_TOKEN`

### 5e. For production — add a real phone number

1. **WhatsApp → Phone Numbers → Add phone number**
2. Verify with SMS / voice call
3. This will be the number that texts users their stickers

> 💡 **Testing tip**: With just the test number + your own WhatsApp added as recipient, you can fully test the bot on yourself before going live.

---

## 6. Environment Variables

Edit your `.env.local` file:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhb...

# WhatsApp Business API
WHATSAPP_ACCESS_TOKEN=EAAxxxxxxxxxx
WHATSAPP_PHONE_NUMBER_ID=1234567890
WHATSAPP_API_VERSION=v19.0

# App URL (change for production)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

---

## 7. Add Your Game

1. Copy your entire game folder into `/public/game/`
   - Your main HTML file must be at `/public/game/index.html`
   - All game assets (JS, CSS, images, sounds) should be in that folder

2. **To auto-submit scores** — add this to your game's "game over" logic:
   ```javascript
   // Call this when the game ends
   function submitFinalScore(score) {
     window.parent.postMessage(
       { type: 'GAME_SCORE', score: score },
       '*'
     );
   }
   ```
   The leaderboard will update automatically.

3. If you can't modify the game code, players can manually enter their score in the input box below the game.

---

## 8. Add Your Custom Images

### Login page image (right panel)

1. Drop your image in `/public/` (e.g. `/public/mascot.png`)
2. Open `/app/login/page.tsx`
3. Find the comment `<!-- CUSTOM IMAGE SLOT -->` (around line 80)
4. Replace the placeholder `<div>` with:
   ```tsx
   import Image from 'next/image';
   
   <Image
     src="/mascot.png"
     alt="Your mascot"
     width={192}
     height={192}
     className="rounded-2xl object-cover"
   />
   ```

### Free Attendance page image

1. Drop your image in `/public/` (e.g. `/public/free-attendance.jpg`)
2. Open `/app/free-attendance/page.tsx`
3. Find the comment `<!-- Free Attendance image slot -->` (around line 40)
4. Replace the placeholder with:
   ```tsx
   import Image from 'next/image';
   
   <div className="w-full max-w-2xl rounded-2xl overflow-hidden border-2 border-red/30 glow-red">
     <Image
       src="/free-attendance.jpg"
       alt="Free Attendance"
       width={800}
       height={600}
       className="w-full object-cover"
     />
   </div>
   ```

---

## 9. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

You should be redirected to `/login` → click "Continue with Google" → lands on `/memes`.

---

## 10. Deploy to Vercel

### 10a. Push to GitHub

```bash
git add .
git commit -m "initial commit"
git push origin main
```

### 10b. Import to Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repo
3. Framework preset: **Next.js** (auto-detected)
4. Click **Deploy**

### 10c. Add environment variables on Vercel

1. In your Vercel project → **Settings → Environment Variables**
2. Add all variables from your `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `WHATSAPP_ACCESS_TOKEN`
   - `WHATSAPP_PHONE_NUMBER_ID`
   - `WHATSAPP_API_VERSION`
   - `NEXT_PUBLIC_SITE_URL` → set to your Vercel URL (e.g. `https://cooked.vercel.app`)
3. **Redeploy** after adding variables

### 10d. Update redirect URIs

After getting your Vercel domain:

1. **Google Cloud Console** → your OAuth client → add:
   ```
   https://cooked.vercel.app/api/auth/callback
   ```

2. **Supabase** → Authentication → URL Configuration → add:
   ```
   https://cooked.vercel.app
   https://cooked.vercel.app/**
   ```

---

## 11. Post-Deploy Checklist

- [ ] Google login works on production URL
- [ ] Memes can be posted (image + text)
- [ ] Likes and comments work
- [ ] Sticker upload works (check Supabase Storage → `media` bucket)
- [ ] WhatsApp sticker delivery works (test with your own number)
- [ ] Pack WhatsApp delivery works
- [ ] Game iframe loads
- [ ] Score submission works
- [ ] Leaderboard shows scores
- [ ] Free Attendance page loads with your image
- [ ] Navigation works on mobile
- [ ] Dark mode looks correct on mobile browsers

---

## 12. Troubleshooting

### "Invalid login redirect URI" on Google login
→ Make sure your current domain is in the **Authorized redirect URIs** in Google Cloud Console AND in Supabase's **URL Configuration**.

### WhatsApp sends fail with "Token expired"
→ Your access token is temporary. Generate a permanent system user token from Meta Business Manager.

### "new row violates row-level security policy"
→ Check that the user is logged in and that your RLS policies are correct. Re-run `schema.sql` if needed.

### Images not loading from Supabase Storage
→ Make sure the `media` bucket is set to **Public** in Supabase → Storage → your bucket → settings.

### Game iframe shows blank / 404
→ Make sure your game is at `/public/game/index.html`. The file must exist at that exact path.

### Scores not saving
→ Make sure the user is logged in (scores require `auth.uid()`). Check the `game_scores` RLS policy.

---

## File Structure Reference

```
cooked/
├── app/
│   ├── api/
│   │   ├── auth/callback/route.ts      ← Google OAuth callback
│   │   └── whatsapp/
│   │       ├── send-sticker/route.ts   ← Send single sticker via WA
│   │       └── send-pack/route.ts      ← Send full pack via WA
│   ├── free-attendance/page.tsx        ← Free Attendance page
│   ├── game/page.tsx                   ← Game + leaderboard
│   ├── library/page.tsx                ← Sticker library
│   ├── login/page.tsx                  ← Google login page
│   ├── marketplace/page.tsx            ← Sticker packs
│   ├── memes/page.tsx                  ← Anonymous meme feed
│   ├── globals.css                     ← Global styles
│   └── layout.tsx                      ← Root layout + fonts
├── components/
│   ├── Leaderboard.tsx
│   ├── MemeCard.tsx
│   ├── Navbar.tsx
│   ├── StickerCard.tsx
│   └── StickerPackCard.tsx
├── lib/
│   ├── supabase.ts                     ← Browser Supabase client
│   └── supabase-server.ts              ← Server Supabase client
├── public/
│   └── game/index.html                 ← Drop your game here
├── supabase/
│   └── schema.sql                      ← Run this in Supabase SQL editor
├── types/index.ts                      ← TypeScript types
├── middleware.ts                       ← Auth route protection
├── .env.local.example                  ← Copy → .env.local and fill in
└── SETUP.md                            ← This file
```

---

> Made with 🔥 — COOKED
