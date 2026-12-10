# PinForge

A free, AI-powered Pinterest pin maker that runs in the browser. No Canva, no sign-up, and no key required — the built-in copy generator and Pollinations image service work out of the box.

- **Walkthrough video:** [`docs/pinforge-walkthrough.mp4`](docs/pinforge-walkthrough.mp4) (1m 34s, silent, captioned) — core editor + product batch tour
- **Full guide:** [GUIDE.md](GUIDE.md) — deploy, usage, shortcuts, troubleshooting

## Run it

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

To build a production bundle:

```bash
npm run build
npm run preview
```

## Publish it free on Render

1. Push the folder to a GitHub repo.
2. Render Dashboard → **New +** → **Blueprint** → connect the repo → **Apply**.
   (`render.yaml` is included, so no settings to fill in.)
3. Your app is live at `https://<name>.onrender.com` in about two minutes.

Manual alternative: **New +** → **Static Site**, build `npm ci && npm run build`, publish `dist`.
Full steps and troubleshooting are in [GUIDE.md](GUIDE.md#1-publish-free-on-render).

## What it does

- **10 editable pin templates + a blank canvas** — every layer is real, editable DOM, and you can save any design as your own reusable template.
- **My pins library** — save designs in the browser and return to them later. Open, duplicate, update, or delete saved pins at any time, and export/import the whole library as a JSON backup to move it between browsers or devices.
- **Product Pin Studio** — upload 1–5 product photos (plus an optional model), get automatic cutouts, choose a scene, look, ratio and keywords, then compose four ready-to-post pins across eight product layouts. Edit the SEO copy per pin, regenerate a card, send it to the editor, or download the whole batch as a ZIP with `captions.csv`.
- **AI copy studio** — generates a kicker, headline, subtitle, CTA, SEO description, and hashtags in three angles. Works offline with the built-in generator, or connect an OpenAI-compatible provider (OpenAI, OpenRouter, Groq, Ollama, custom) for higher-quality copy. Keys stay in `localStorage`.
- **AI backgrounds** — describe a scene and Pollinations paints a pin-ready backdrop. The free-tier wordmark is trimmed automatically.
- **Full editor** — drag, resize, rotate, snap to guides, inline text editing, fonts, colors, letter spacing, shapes, stickers, image upload, tint, grid, and safe margins.
- **Export** — PNG or JPG at 1× or 2× (2000 × 3000), plus copy/paste-ready caption and hashtags. Product batches also export as PNGs + CSV in one ZIP.
- **Pin It helper** — one click saves the caption, copies it, downloads the PNG at 2× and opens Pinterest's pin builder with the description prefilled. Available from the header, the export dialog and every product pin.
- **Autosave + local library** — your latest design is autosaved in `localStorage`; saved pins, custom templates, product photos, model, options and brand kit live in IndexedDB on this device.

## Privacy

- Designs and uploaded images never leave the browser unless you export them.
- Saved pins and custom templates stay in this browser's IndexedDB until you delete them.
- AI copy only calls a remote provider if you add your own API key.
- AI backgrounds send the scene prompt to Pollinations (free, keyless).
- Product photos and brand assets stay in this browser (IndexedDB); composed variants are session-only.

## Stack

Vite · React 19 · TypeScript · Tailwind CSS v4 · Zustand · lucide-react · html-to-image. Fonts are self-hosted so exports are consistent and offline-friendly.
