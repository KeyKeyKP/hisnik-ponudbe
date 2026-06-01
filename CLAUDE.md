# Hišnik Ponudbe — MVP

## Opis projekta

Web aplikacija (PWA) za hišnika, ki mu pomaga pripraviti ponudbe za stranke.
Hišnik vnese podatke na 4 načine, AI jih ekstrahira v strukturirane postavke,
hišnik pregleda/uredi, in aplikacija generira Word ponudbo (.docx).

## Arhitektura

```
[Frontend: React + Vite]  →  [Worker: Cloudflare Worker + Hono]  →  [Claude API]
         PWA                        /api/extract (AI)
    mobile-first                    /api/generate (docx)
```

### Frontend (React + Vite)
- **Routing**: react-router-dom
- **State**: React useState/useContext (brez Redux)
- **Storage**: localStorage za MVP (zgodovina ponudb)
- **Styling**: čisti CSS, špartanski izgled, mobile-first
- **PWA**: manifest.json, service worker za offline

### Backend (Cloudflare Worker)
- **Router**: Hono
- **AI**: Claude API (claude-sonnet-4-20250514) — vision za slike, tekst za ostalo
- **Docx**: `docx` npm knjižnica za generiranje Word dokumentov
- **Auth**: brez auth za MVP (1 user)

## 4 input kanali

### 1. Foto / scan zapiska
- Uporabnik slika ročni zapisek s kamero telefona ali naloži sliko
- Slika se pošlje kot base64 na `/api/extract`
- Claude Vision prebere tekst in ekstrahira postavke

### 2. Glasovni posnetek
- Web Speech API (SpeechRecognition) v brskalniku — brezplačno
- Uporabnik nadiktira opis del
- Transkript se pošlje kot tekst na `/api/extract`
- Claude ekstrahira postavke iz transkripta

### 3. Strukturiran obrazec
- Klasičen HTML form z polji: opis dela, količina, enota (dropdown), cena
- Uporabnik ročno vnaša postavke
- NE gre skozi AI — direktno v pregled

### 4. Email / SMS od stranke
- Uporabnik prilepi besedilo emaila ali SMS sporočila
- Tekst se pošlje na `/api/extract`
- Claude ekstrahira zahteve stranke v postavke

## Data model

### Ponudba (localStorage objekt)
```json
{
  "id": "p-2026-001",
  "stevilka": "P-2026-001",
  "stranka": {
    "ime": "Horvat Peter",
    "naslov": "Cankarjeva 12, Koper",
    "email": "peter@example.com",
    "telefon": "041 123 456"
  },
  "datum": "2026-06-01",
  "veljavnost_dni": 30,
  "ddv_stopnja": 22,
  "postavke": [
    {
      "id": "1",
      "opis": "Zamenjava mešalne baterije",
      "kolicina": 1,
      "enota": "kos",
      "cena_enoto": 45.00
    }
  ],
  "opombe": "Material po dejanski porabi.",
  "status": "osnutek",
  "created_at": "2026-06-01T10:00:00Z"
}
```

### Enote (dropdown opcije)
- kos, ura, m², m, kg, komplet, pavšal

## API endpoints

### POST /api/extract
Request:
```json
{
  "type": "image" | "text",
  "content": "<base64 string>" | "<tekst>",
  "context": "foto_zapiska" | "govor" | "email"
}
```
Response:
```json
{
  "stranka": { "ime": "", "naslov": "", "telefon": "", "email": "" },
  "postavke": [
    { "opis": "", "kolicina": 1, "enota": "kos", "cena_enoto": 0 }
  ],
  "opombe": ""
}
```

### POST /api/generate
Request: celoten ponudba objekt (glej data model zgoraj)
Response: .docx datoteka (binary blob)

## Ponudba .docx format

A4, pokončno, Arial font. Struktura:
1. **Glava**: ime podjetja hišnika, naslov, kontakt, davčna
2. **Naslov**: "PONUDBA" + številka (P-2026-001)
3. **Podatki stranke**: ime, naslov
4. **Datum in veljavnost**
5. **Tabela postavk**: Zap.št. | Opis | Količina | Enota | Cena/enoto | Skupaj
6. **Seštevek**: Skupaj brez DDV, DDV 22%, Skupaj z DDV
7. **Opombe**
8. **Podpis**: črta za podpis, ime hišnika

Za MVP so podatki hišnika hardcodirani. V fazi 2 se preberejo iz profila.

## Struktura datotek

```
frontend/
  src/
    main.jsx          — vstopna točka, router setup
    App.jsx           — layout wrapper
    app.css           — globalni stili (špartanski)
    pages/
      Home.jsx        — domači zaslon (4 gumbi + zadnje ponudbe)
      NovaInput.jsx   — input zaslon (router po tipu: foto/govor/form/email)
      PregledPostavk.jsx — pregled, urejanje, generiranje docx
    components/
      PhotoInput.jsx  — kamera / upload slike
      VoiceInput.jsx  — Web Speech API snemanje
      FormInput.jsx   — ročni vnos postavk
      EmailInput.jsx  — prilepi email/SMS tekst
      PostavkeEditor.jsx — tabela postavk z urejanjem
    api/
      worker.js       — fetch wrapper za klice na Worker

worker/
  src/
    index.js          — Hono app, CORS, routing
    routes/
      extract.js      — POST /api/extract (Claude API klic)
      generate.js     — POST /api/generate (docx generiranje)
    prompts/
      extraction.js   — system prompt za Claude ekstrakcijo
```

## Razvojni ukazi

```bash
# Frontend
cd frontend && npm install && npm run dev

# Worker (lokalno)
cd worker && npm install && npx wrangler dev

# Deploy
cd frontend && npm run build
cd worker && npx wrangler deploy
```

## Jezik / lokalizacija

- UI je v **slovenščini**
- Vsi teksti, gumbi, sporočila so v slovenščini
- Ponudba .docx je v slovenščini
- Šumniki (č, š, ž) morajo delovati povsod (UTF-8)

## Smernice za razvoj

- Mobile-first: primarni uporabnik je hišnik na terenu s telefonom
- Špartanski izgled: minimalen CSS, brez UI frameworka, funkcionalnost pred estetiko
- Brez TypeScript za MVP: čisti .jsx in .js
- Error handling: jasna slovenská sporočila ob napakah
- Dostopnost: osnovni aria atributi, dovolj velik tap target (44px+)
