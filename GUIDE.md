# PinForge — Publish & Use Guide

PinForge is a free, browser-based Pinterest pin maker. No Canva, no sign-up, and no API key:
the copy generator works offline and AI backgrounds run on the free Pollinations service.

- **Walkthrough video:** [`docs/pinforge-walkthrough.mp4`](docs/pinforge-walkthrough.mp4) (57s, silent, captioned)
- **Local app:** `npm install` then `npm run dev`
- **Production build:** `npm run build` → `dist/`

---

## 1. Publish free on Render

Render hosts the built files on a global CDN with automatic HTTPS. A static site stays free and
needs no server, database, or environment secrets.

### Before you start: push the project to GitHub

The folder is not a git repository yet. Run this once:

```bash
git init
git add .
git commit -m "PinForge — free AI Pinterest pin maker"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/pinforge.git
git push -u origin main
```

`node_modules/`, `dist/`, and local temp files are already ignored by `.gitignore`.
Create the empty `pinforge` repo on GitHub first, then paste its URL in the `remote add` line.

### Option A — Blueprint (recommended, uses the included `render.yaml`)

1. Sign in at [dashboard.render.com](https://dashboard.render.com) with GitHub.
2. Click **New +** → **Blueprint**.
3. Pick the `pinforge` repository and click **Connect**.
4. Render reads `render.yaml`, shows the `pinforge` static site, and asks for a name.
   Click **Apply**.
5. Wait ~1–2 minutes for the first build. Your URL appears at the top:
   `https://pinforge-xxxx.onrender.com`.

The included blueprint already sets:

| Setting | Value |
| --- | --- |
| Runtime | Static site |
| Build command | `npm ci && npm run build` |
| Publish directory | `./dist` |
| Node version | 22 |
| SPA fallback | `/*` → `/index.html` |
| Caching | hashed `/assets/*` and `/fonts/*` cached for a year |

### Option B — Manual static site

Use this if you would rather not use a Blueprint:

1. **New +** → **Static Site** → connect the repo.
2. Fill in:
   - **Name:** `pinforge`
   - **Branch:** `main`
   - **Build Command:** `npm ci && npm run build`
   - **Publish Directory:** `dist`
3. (Optional) **Environment** → add `NODE_VERSION = 22`.
4. Click **Create Static Site**.
5. After the first deploy, open **Redirects/Rewrites** and add:
   - Source `/*` → Destination `/index.html` → Action **Rewrite**
   (Only needed if you later add client-side routing; harmless now.)

### Updating the live site

```bash
git add .
git commit -m "Update copy"
git push
```

Render redeploys automatically on every push to `main`.

### Custom domain

**Settings** → **Custom Domains** → **Add Custom Domain**, then point a `CNAME` at the
`onrender.com` hostname Render shows. HTTPS is issued automatically.

### Render troubleshooting

| Symptom | Fix |
| --- | --- |
| Build fails on `npm ci` | Commit `package-lock.json`, or switch the build command to `npm install && npm run build`. |
| Build fails on Node version | Set `NODE_VERSION=22` in the service's environment variables. |
| Blank page after deploy | Publish directory must be `dist`, not the repo root. |
| 404 on a deep link | Add the `/*` → `/index.html` rewrite. |
| AI backgrounds fail | Pollinations is a free public service and can rate-limit; wait a minute and retry. Everything else still works. |

---

## 2. How to use PinForge

### The 60-second version

1. **Pick a template** in the left panel (10 layouts + blank).
2. Click **AI copy**, type a topic, and click **Generate 3 versions**.
3. Click **Use this copy** on the angle you like.
4. (Optional) Open the **AI** tab and generate a background from a scene description.
5. Click **Export pin** → 2× → **Download pin**.
6. Copy the caption/hashtags from the same dialog and upload the PNG to Pinterest.

### Step by step

**1. Start a design**
Open the **Templates** tab and click any card. The whole layout is applied, and **Undo** (top bar)
brings the previous design back. **Blank** starts an empty 1000 × 1500 canvas.

**2. Edit text**
- Double-click a text layer to edit it in place; `Ctrl + Enter` (or clicking away) commits.
- Or select the layer and edit **Content** in the right-hand inspector.
- The inspector also exposes font, size, weight, line height, letter spacing, alignment,
  uppercase, color, opacity, and shadow.
- Applying AI copy auto-fits long headlines so they never collide with the subtitle.

**3. Generate copy with AI**
Click **AI copy** in the top bar (or **AI → Generate 3 versions**). Set:
- **Topic** — e.g. `easy sourdough for beginners`
- **Audience** — optional, e.g. `busy parents`
- **Tone** — friendly, expert, playful, minimal…
- **Goal** — traffic, saves, sales, follows…
- **Format** — auto, listicle, how-to, story…

You get three complete angles: kicker, headline, subtitle, CTA, SEO description, and hashtags.
**Use this copy** applies it to the pin and saves the caption for export. The clipboard button on
each card copies just the caption + hashtags.

The built-in generator needs no account. To use a stronger model, open **AI settings** (gear icon)
and connect OpenAI, OpenRouter, Groq, a local Ollama instance, or any OpenAI-compatible endpoint.
The key is stored in this browser only and never sent anywhere except the provider you choose.
If a remote call fails, PinForge silently falls back to the built-in generator.

**4. Generate a background**
Open the **AI** tab → **AI background**, describe the scene (`warm linen table with sourdough
bread and eucalyptus`), pick a style, and click **Generate background**. It usually takes
10–30 seconds; the free tier allows about one image every 45 seconds, and the app tells you when
the next free slot opens. The free-tier wordmark is cropped off automatically. The **Backdrop** tab
has the manual options too: solid colors, gradients, patterns (dots, grid, arches, checks, waves,
stripes, terrazzo), photo upload, and a tint slider for text legibility.

**5. Add elements**
The **Elements** tab has shapes (rectangle, rounded, circle, line, arrow, star, blob…), stickers,
and image uploads. Images can be cropped/fitted, tinted, and layered.

**6. Move things around**
- Drag to move — rose guide lines appear when edges or centers align.
- Hold **Alt** while dragging to disable snapping.
- Drag a corner/edge handle to resize; hold **Shift** to keep the aspect ratio.
- Drag the round handle above a layer to rotate; hold **Shift** to snap to 15°.
- Arrow keys nudge by 1 px, **Shift + arrows** by 10 px.
- **Delete** removes the selected layer, **Ctrl + D** duplicates it.
- Layer order and locking live in the inspector's **Layer** section.

**7. Export**
Click **Export pin** (or `Ctrl + S`), choose:
- **PNG** (crisp, larger) or **JPG** (smaller)
- **1×** (1000 × 1500) or **2×** (2000 × 3000)

The dialog also holds the Pinterest caption and hashtags; **Copy** puts both on the clipboard and
**Save caption** stores them with the design. The downloaded file has no watermark and uses the
self-hosted fonts, so it matches the canvas exactly.

**8. Autosave**
The current design is saved to `localStorage` ~0.5 s after every change. The header shows
**Saved** / **Saving**. Designs are per-browser, not per-account.

### Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl/⌘ + Z` | Undo |
| `Ctrl/⌘ + Shift + Z`, `Ctrl/⌘ + Y` | Redo |
| `Ctrl/⌘ + D` | Duplicate selected layer |
| `Ctrl/⌘ + S` | Open export |
| `Delete` / `Backspace` | Delete selected layer |
| `Esc` | Finish editing / deselect |
| Arrow keys | Nudge 1 px (`Shift` = 10 px) |
| `Shift` while resizing | Keep aspect ratio |
| `Shift` while rotating | Snap to 15° |
| `Alt` while dragging | Disable snapping |
| `Ctrl/⌘ + Enter` (inline edit) | Commit text |

---

## 3. Feature list

**Copy & AI**
- Three AI copy angles per topic: kicker, headline, subtitle, CTA, description, hashtags
- Tone, goal, audience, and format controls
- Offline built-in generator — free forever, no key
- Optional OpenAI / OpenRouter / Groq / Ollama / custom provider with connection test
- One-click apply with automatic text fitting
- Caption + hashtag copy buttons

**AI backgrounds**
- Free, keyless text-to-image via Pollinations (Flux)
- Prompt suggestions and style presets
- Automatic cropping of the free-tier wordmark
- Light/dark tint overlay for legible text

**Design**
- 10 designer templates + blank canvas, all fully editable
- Real typography: 12 self-hosted woff2 font faces (Archivo Black, Bebas Neue, Caveat, Inter,
  Playfair Display, Poppins, Space Grotesk…)
- Text styles: size, weight, line height, tracking, align, uppercase, color, opacity, shadow
- Solid, gradient, pattern, and photo backgrounds with legibility tint
- Shapes, emoji stickers, image upload
- Drag, resize, rotate, snapping guides, layer ordering, lock
- Grid and safe-margin overlays
- Inline text editing
- Undo/redo history, duplicate, keyboard nudging
- Zoom to fit and manual zoom

**Export**
- PNG or JPG
- 1× (1000 × 1500) and 2× (2000 × 3000) retina output
- Watermark-free, fonts embedded in the render
- Caption and hashtag export/copy
- Filename derived from the design name

**App**
- No sign-up, no server, no tracking
- Autosave to `localStorage`
- Responsive desktop + mobile layout
- 400 kB JS bundle (~121 kB gzipped), self-hosted fonts, works offline after first load

---

## 4. Privacy & limits

- Designs, uploads, and settings stay in this browser (`localStorage`).
- AI copy only leaves the browser if you add your own provider key.
- AI background prompts are sent to Pollinations (`image.pollinations.ai`) — no account needed.
- Free AI images can take 10–30 s. The free tier allows roughly **one image every 45 seconds**; if
  you hit the limit, PinForge tells you how long to wait before retrying.
- Because the app is static, nothing is stored on the server. Clearing site data clears designs.
- For a public multi-user launch, proxy any paid AI keys through your own backend rather than
  shipping them to the browser.

---

## 5. Development

```bash
npm install
npm run dev        # http://localhost:5173
npx tsc --noEmit   # type check
npm run build      # type check + production bundle in dist/
npm run preview    # serve the production bundle
```

To regenerate the walkthrough video (needs a running dev server):

```bash
npm i --no-save --no-package-lock puppeteer-core ffmpeg-static
node scripts/make-walkthrough.mjs
```

The script drives a real Chrome window, records the session, speeds up the AI generation wait,
and writes `docs/pinforge-walkthrough.mp4`.
