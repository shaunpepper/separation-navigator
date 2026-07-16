# Separation Navigator 🇨🇦

A shared roadmap for two separating partners in Canada — from the day of
separation to a finalized divorce — with province-by-province guidance and an
AI mediator to keep conversations constructive.

**Educational tool only. Not legal advice.** Each party should get independent
legal advice before signing any agreement. If there has been family violence,
shared mediation is not appropriate — seek individual support (call 211).

---

## Features

- **Two-party co-login** — one partner creates a journey and shares a 6-character
  invite code; nothing counts as "done" until *both* confirm it.
- **Nine-stage roadmap** grounded in the real Canadian process: separation date,
  interim stability, parenting plans (Divorce Act language), financial
  disclosure, support (Federal Child Support Guidelines / SSAG), property
  division, the separation agreement + independent legal advice, filing, and
  the one-year clock through to the Certificate of Divorce.
- **All 13 provinces & territories** — court, key statute, property regime, and
  common-law rules for each.
- **AI mediator (Claude)** — a neutral third voice in a fully shared chat,
  briefed on the province's framework and the couple's progress.
- **Serverless API proxy** — your Anthropic key lives on the server, never in
  the browser bundle.
- **Real two-device sync** via Supabase — both partners can be on separate
  phones/laptops and see each other's progress live.

---

## Deploy to Vercel (recommended)

### 1. Supabase — shared data store

1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `supabase/migrations/001_journey_store.sql`
3. Go to **Settings → API** and copy your **Project URL** and **anon public** key

### 2. Anthropic API key

Get one from [console.anthropic.com](https://console.anthropic.com) → API Keys.

### 3. Vercel deploy

1. Go to [vercel.com](https://vercel.com) → **Add New Project** → import `separation-navigator` from GitHub
2. Vercel auto-detects Vite — no build settings to change
3. Add these **Environment Variables** before deploying:

| Variable | Where it comes from | Exposed to browser? |
|---|---|---|
| `ANTHROPIC_API_KEY` | console.anthropic.com | ❌ Server only |
| `VITE_SUPABASE_URL` | Supabase → Settings → API | ✅ Safe (public) |
| `VITE_SUPABASE_ANON_KEY` | Supabase → Settings → API | ✅ Safe (public) |

4. Click **Deploy** — you'll have a live URL in ~30 seconds.

Every push to `main` redeploys automatically.

---

## Run locally

```bash
npm install
cp .env.example .env.local
# Fill in all three values in .env.local
npx vercel dev   # runs both Vite + the api/ serverless function together
```

---

## Architecture

```
Browser
  ├── src/App.jsx          — React UI, journey logic, chat
  ├── src/storage.js       — Supabase adapter (localStorage fallback when env vars missing)
  └── /api/chat  ──POST──► api/chat.js (Vercel serverless)
                                └──► Anthropic API  (key never leaves server)
```

The invite code (e.g. `XK4P2R`) is the access-control mechanism — anyone with
the code can join. This is intentional for ease of use; for a production app
with sensitive data, add Supabase Auth.

---

## License

MIT
