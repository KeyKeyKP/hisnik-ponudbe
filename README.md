# 🔧 Hišnik Ponudbe

Web aplikacija za hišnike — pripravi ponudbo iz zapiska, govora, obrazca ali emaila stranke.

## Quick start

### 1. Kloniraj in namesti

```bash
git clone <repo-url>
cd hisnik-ponudbe

# Frontend
cd frontend && npm install

# Worker
cd ../worker && npm install
```

### 2. Nastavi API ključ

```bash
# V worker/ mapi ustvari .dev.vars
cd worker
echo 'ANTHROPIC_API_KEY=sk-ant-...' > .dev.vars
```

### 3. Zaženi lokalno

V dveh terminalih:

```bash
# Terminal 1: Worker (port 8787)
cd worker && npm run dev

# Terminal 2: Frontend (port 5173)
cd frontend && npm run dev
```

Odpri `http://localhost:5173`

## Deploy na Cloudflare

```bash
# 1. Frontend → Cloudflare Pages
cd frontend && npm run build
# Poveži GitHub repo na Cloudflare Pages dashboard
# Build command: cd frontend && npm run build
# Output directory: frontend/dist

# 2. Worker → Cloudflare Workers
cd worker
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler deploy

# 3. Posodobi ALLOWED_ORIGIN v wrangler.toml na produkcijski URL
# 4. Nastavi VITE_API_URL v Cloudflare Pages env variables
```

## Struktura

```
frontend/     React + Vite PWA
  src/
    pages/    Home, NovaInput, PregledPostavk
    components/  PhotoInput, VoiceInput, FormInput, EmailInput, PostavkeEditor
    api/      worker.js (fetch), storage.js (localStorage)

worker/       Cloudflare Worker + Hono
  src/
    routes/   extract.js (AI), generate.js (docx)
    prompts/  extraction.js (system prompt)
```
