# 31 Dec · NYE Audio + Video DJ Cinema Player

**Live App (Cloudflare):** https://nye-dj-player.sarathi-mcp-worker.workers.dev

A production-ready, Netflix-style **YouTube Audio + Video DJ Player** with a 3-question party profiler, BPM-paced recommendation engine, dual-deck auto-mixing, beat-reactive lighting & equalizer, follow-along dance coach, and synced bottom lyrics.

## Run Locally
```bash
python3 -m http.server 8765
```
Open `http://localhost:8765` in your browser.

## Deploy to Cloudflare
This project includes `wrangler.jsonc` and `_headers` (with `Referrer-Policy: strict-origin-when-cross-origin` for YouTube IFrame API compatibility).

### Option A: Cloudflare Workers / Pages CLI
```bash
npx wrangler deploy
```
*(Or for Cloudflare Pages directly: `npx wrangler pages deploy . --project-name nye-dj-player`)*

### Option B: Cloudflare Pages Git Integration
1. Push this directory to GitHub/GitLab.
2. In Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages**, connect the repo.
3. Leave Build Command empty and set Build Output Directory to `/`.

## Keyboard Shortcuts
- `Space` — Play / Pause
- `M` — Auto-Mix Next
- `F` — Fullscreen
- `L` — Toggle Lyrics (CC)
- `D` — Toggle Dance Move Coach
- `←` / `→` — Seek ±10s
