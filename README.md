# 31 Dec · NYE Audio + Video DJ Cinema Player

**Live App (Cloudflare):** https://nye-dj-player.sarathi-mcp-worker.workers.dev

A production-ready, Netflix-style **YouTube Audio + Video DJ Player** built for New Year's Eve parties. Answer 3 quick questions about your crowd, language, and vibe, and the player curates a randomized, beat-paced YouTube audio + video mix with seamless equal-power crossfades, concert stage lighting, a 64-band spectrum equalizer, and a real-person follow-along choreography guide.

---

## Features

- **3-Question Party Profiler:** Tailors the set by **Region & Language** (*India Fusion: Marathi + Hindi + Punjabi + English*, *Marathi*, *Punjabi*, *South Indian*, *Global*, *Latin*, *Europe*, *East Asia*), **Community & Age**, and **Mood & Genre**.
- **Smart Randomized Recommendations:** 40 verified playable YouTube hits with weighted scoring, trending hit boosts, artist-diversity spacing, and randomized session ordering.
- **Netflix-Style Fullscreen Cinema Player:** Full-bleed dual YouTube decks (`playerA` & `playerB`), auto-hiding HUD, progress scrubber, **Auto-Mixing Next** card, and **00:00 NYE Drop** countdown.
- **Zero-Delay Equal-Power Crossfader:** Pre-buffers the upcoming track at `0` volume and mixes using a cosine/sine equal-power curve with a subtle sub-bass bridge so energy never drops.
- **Hybrid Peak-Beat Mode (`Peak: Hybrid`):** Randomly mixes high-energy **Peak Drops** (skipping slow intros/outros) and **Full Songs**—switchable anytime between `Hybrid`, `Always`, and `Off`.
- **In-Video Promo & Outro Auto-Skip:** Uses the SponsorBlock API plus configurable outro skip (`25s` default) to jump past non-music intros, promos, and end-screen credits.
- **Broadcast Stage Lighting & 64-Band Equalizer:** Volumetric concert beams, spotlights, reflective stage floor, geometric truss, CO2 cryo drops, 1,080+ micro-rays, and a spinning disco mirror ball—all strictly locked to song playback and BPM.
- **Real-Person Choreo Guide:** Beat-synced 4-pose dancer sprite card (`Side Step Groove`, `Hands Up & Bounce`, `Bhangra / Thumka`, `Fist Pump Drop`, `Shoulder Pop`) with live beat counter.
- **Non-Degrading Web Audio DJ SFX:** Separate compressed Web Audio graph for `Filter Sweep`, `Sub Drop`, `Riser`, and `NYE Shimmer` at key moments without touching YouTube audio fidelity.
- **1,000+ Song Live Indexer & Custom Media:** Index 1,000+ embeddable YouTube songs via a YouTube Data API v3 key, load any YouTube Playlist URL (`?list=...`), or play local `MP3`/`MP4` files.

---

## Run Locally
```bash
python3 -m http.server 8765
```
Open `http://localhost:8765` in your browser.

---

## Deploy to Cloudflare
This project includes `wrangler.jsonc` and `_headers` (with `Referrer-Policy: strict-origin-when-cross-origin` for YouTube IFrame API compatibility).

### Option A: Cloudflare CLI (`wrangler`)
```bash
npx wrangler deploy
```
*(Or classic Cloudflare Pages: `npx wrangler pages deploy . --project-name nye-dj-player --force`)*

### Option B: Cloudflare Pages Git Integration
1. In Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages**, connect `prasad8mhatre/nye-dj-player`.
2. Leave **Build command** empty and set **Build output directory** to `/`.

---

## Keyboard Shortcuts
- `Space` — Play / Pause
- `M` — Auto-Mix Next
- `F` — Fullscreen
- `L` — Cycle Stage Layout
- `D` — Toggle Choreo Guide
- `X` — Trigger DJ Sound FX
- `←` / `→` — Seek ±10s
