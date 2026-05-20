# 🔥 COOKED

> The unofficial college chaos hub.

Anonymous meme sharing · WhatsApp sticker delivery · Embedded game with leaderboard · Free Attendance

---

## Features

| Page | What it does |
|------|-------------|
| `/memes` | Post memes anonymously (image or text). Like, comment, report. |
| `/library` | Browse & upload stickers. Send any sticker to WhatsApp. Edit your own tags. |
| `/marketplace` | Curated sticker packs. Send full packs to WhatsApp in one click. |
| `/game` | Play the embedded game. Scores saved to leaderboard via Google account. |
| `/free-attendance` | 👁️ |

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Auth**: Supabase Auth with Google OAuth
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage
- **WhatsApp**: Meta WhatsApp Business API
- **Deploy**: Vercel

## Setup

See [SETUP.md](./SETUP.md) for the complete step-by-step guide.

```bash
git clone https://github.com/YOUR_USERNAME/cooked.git
cd cooked
npm install
cp .env.local.example .env.local
# fill in .env.local
npm run dev
```

## License

Do whatever you want with this. It's COOKED.
