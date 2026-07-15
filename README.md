# Separation Navigator 🇨🇦

A shared roadmap for two separating partners in Canada — from the day of
separation to a finalized divorce — with province-by-province guidance and an
AI mediator to keep conversations constructive.

**Educational tool only. Not legal advice.** Each party should get independent
legal advice before signing any agreement. If there has been family violence,
shared mediation is not appropriate — seek individual support (call 211).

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

## Run it locally

```bash
npm install
cp .env.example .env   # add your Anthropic API key
npm run dev
```

## The mediator

`src/App.jsx` calls the Anthropic Messages API directly from the browser using
`VITE_ANTHROPIC_API_KEY`. That is fine for local demos, **but never ship a
browser-exposed API key**. For production, put the call behind a tiny
serverless proxy (Cloudflare Worker, Vercel function, Supabase Edge Function)
that holds the key and forwards the request.

## Real two-party sync

`src/storage.js` currently uses `localStorage`, which only syncs within one
browser (fine for demoing both roles in two tabs... of the same browser).
For genuine two-device co-login, replace the two functions in `storage.js`
with a shared backend — a single Supabase table with `key` / `value` columns
is the fastest path — keeping the same async `sGet(key)` / `sSet(key, value)`
signatures. The app polls every 6 seconds, so no realtime channel is required.

## License

MIT
