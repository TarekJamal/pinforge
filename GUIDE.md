# PinForge — Publish & Use Guide

PinForge is a free, browser-based Pinterest pin maker. No Canva, no sign-up, and no API key:
the copy generator works offline and AI backgrounds run on the free Pollinations service.

- **Walkthrough video:** [`docs/pinforge-walkthrough.mp4`](docs/pinforge-walkthrough.mp4) (1m 34s, silent, captioned) — editor + Product Pin Studio
- **Local app:** `npm install` then `npm run dev`
- **Production build:** `npm run build` → `dist/`

---

## 1. Publish free on Render

Render hosts the built files on a global CDN with automatic HTTPS. A static site stays free and
needs no server, database, or environment secrets.

### Before you start: push the project to GitHub

This folder is already a git repository with an initial commit. Create an empty `pinforge` repo on
GitHub, then point this project at it and push:

```bash
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/pinforge.git
git push -u origin main
```

`node_modules/`, `dist/`, and local temp files are already ignored by `.gitignore`.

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
| AI backgrounds fail | Pollinations is a free public service and can rate-limit (402/403/429). Wait a minute and retry; Product Pin Studio still completes with gradient backgrounds. |

---

## 2. How to use PinForge

### The 60-second version

1. **Pick a template** in the left panel (10 layouts + blank).
2. Click **AI copy**, type a topic, and click **Generate 3 versions**.
3. Click **Use this copy** on the angle you like.
4. (Optional) Open the **AI** tab and generate a background from a scene description.
5. Click **Export pin** → 2× → **Download pin**.
6. Copy the caption/hashtags from the same dialog and upload the PNG to Pinterest.

For product batches: click **Product pin** → upload 1–5 photos → pick a scene/look/layouts →
**Create N pins** → edit copy → **Download all (.zip)**.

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

**Pin It helper**
Click **Pin it** in the header, in the export dialog, or on any product pin. The app saves the
caption, copies it, downloads the PNG at 2× and opens Pinterest's pin builder in a new tab:

1. The description is already filled in from the caption + hashtags.
2. Drag the downloaded PNG into the Pinterest tab (or click **Upload** there).
3. Pick a board and publish.

Pinterest needs you to be logged in; if the tab is blocked, allow pop-ups for this site and click
the fallback link shown in the export dialog. The image itself cannot be sent through the URL —
Pinterest only accepts a public image URL there — so the PNG download + upload step is required.

**8. Autosave, My pins, and custom templates**
The current design is autosaved to `localStorage` ~0.5 s after every change. The header shows
**Saved** / **Saving**. This is a single working slot, not a history, but it survives refresh.

To keep more than one design:
- Click **My pins** (folder icon in the top bar) → **Save current pin**.
- Each card can be **opened**, **duplicated**, or **deleted** (delete asks for confirmation).
- Saving again while the same pin is open updates that entry instead of creating a duplicate.
- Saved pins live in this browser's IndexedDB and survive refresh/restarts. Clearing site data
  removes them; download the PNG from **Export pin** when you need a permanent copy.

To back up or move the library:
- In **My pins**, click **Export library** — this downloads one JSON file containing every saved
  pin and custom template, including their images.
- On another browser or device, open **My pins** → **Import library** and choose that JSON file.
- Import merges by id: new items are added, and items with the same id are updated. Existing
  entries that are not in the file stay untouched. Invalid files are rejected without changing
  the library.

To reuse a layout:
- In the **Templates** tab, click **Save current design as template**.
- The snapshot appears under **My templates** at the top of the panel; click it to apply the same
  size, background, and layers to a fresh design. Use the trash icon to delete it.
- The template name comes from the design name field in the top bar, so rename the design first if
  you want a specific label.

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

## 3. Product Pin Studio

The **Product pin** button in the header opens a batch workflow for real product photos. It
produces four pins with SEO copy in one pass, without Canva or a paid image model.

### Upload and cut out

1. Click **Upload product photos** and choose **1–5** images (JPG, PNG, or WEBP).
2. Each photo is cut out automatically in the browser. Plain white or flat backgrounds work best.
   - **Original / Cut out** switches a single photo between its cutout and the framed original.
   - **Re-cut** re-runs the cutout after you change **Cutout threshold**.
   - A higher threshold removes more background but can eat light edges; 30 is a good default.
3. Optionally add a **model photo** for the *Model + product* layout. Use **Cut out** for a
   lifestyle cutout, or leave **Original** for a framed photo card.

### Choose the batch

- **Aspect ratio** — 2:3 (1000 × 1500), 1:1, 3:4, 4:5, or 9:16.
- **Style look** — Clean studio, Warm editorial, Soft pastel, Bold graphic, Dark luxe.
- **Layouts** — pick up to **4 of 8**: Product hero, Side by side, 3-up collage, Model + product,
  Before / after, Review / quote, Bundle grid, Promo badge.
- **Target keywords** — optional; used in titles, descriptions, and hashtags.
- **Brand kit** — optional name, website, logo, display/body fonts, and accent colour. It is added
  to the footer of every composed pin.
- **Scene** — pick one of 14 backdrops (studio, kitchen, cafe, park, beach, bedroom, garden, school,
  gym, office, autumn, holiday, pastel, bold).
- **Scene count**
  - **1 scene × 4 layouts** (default) — one AI background, four different layouts and crops. Fast
    and quota-friendly.
  - **4 scenes · slow** — one AI scene per layout, generated in a queue. Takes about 3–4 minutes
    because the free tier allows roughly one image every 45 seconds.

### Create, edit, and export

Click **Create N pins**. The results grid shows every pin with editable **title**, **description**,
and **hashtags**, and per-card actions:

- **Regenerate** — new copy and a new AI scene for that card. If the scene service is busy, the
  existing gradient/scene is kept.
- **Use this pin** — loads the pin into the main editor as a fully editable design.
- **PNG** — downloads that pin at 2× (for 1000 × 1500 that is 2000 × 3000 px).
- **Caption / #Tags** — copies the description + hashtags, or just the hashtags.

**Download all (.zip)** exports every card as a 2× PNG plus a `captions.csv` (file, title,
description, hashtags) for scheduling or bulk upload.

If Pollinations is rate-limited (HTTP 402/403/429), the batch still completes using the look's
studio gradient. A banner explains the fallback, and **Regenerate** retries the AI scene per card.
The app no longer waits 45 seconds in the default one-scene mode — it falls back immediately.

### What is saved

- Product photos, model photo, options, and brand kit persist in **IndexedDB** (`pinforge-studio`)
  on this device, so a reload keeps your setup.
- Composed variants are session-only; **New batch** clears the results but keeps the photos.
- **Clear photos** removes uploaded product/model images and their cutouts.

### Where your work lives

| Item | Storage | Survives reload? |
| --- | --- | --- |
| Latest design (working slot) | `localStorage` → `pinforge.doc.v1` | Yes |
| My pins library | IndexedDB → `pinforge-studio` / `pins` | Yes |
| My templates | IndexedDB → `pinforge-studio` / `templates` | Yes |
| Product Studio setup | IndexedDB → `pinforge-studio` / `studio` | Yes |
| Product batch variants | Session memory | No — download the ZIP before reloading |
| JSON library backup | File you download (`pinforge-library-YYYY-MM-DD.json`) | Yes — re-import in any browser/device |
| Exported PNG/JPG | Your Downloads folder | Yes |

Everything above is local to the browser and site address. Saved pins, templates, and the working
design survive refresh and browser restarts. Clearing site data, using private browsing, or opening
the app from a different port/domain starts with empty local storage — import the JSON backup to
restore the library. The downloaded files are the permanent copy.

---

## 4. Feature list

**Library & templates**
- Save any design to **My pins** in the browser
- Open, duplicate, update, or delete saved pins
- Save the current design as a reusable custom template
- **My templates** section in the Templates tab with one-click apply and delete
- Export the whole library to JSON and import it on another browser or device
- All library data stays in IndexedDB on this device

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

**Product Pin Studio**
- Upload 1–5 product photos plus an optional model photo
- Browser-side background cutout with tolerance, re-cut, and original/cutout toggle
- 14 scenes, 5 looks, 5 ratios, 1–4 layouts per batch
- 8 product layouts: hero, side by side, 3-up collage, model + product, before/after,
  review/quote, bundle grid, promo badge
- One-scene batch (fast) or four-scene queue (~3–4 min)
- Per-variant SEO copy: title, description, hashtags
- Regenerate, Use this pin, PNG at 2×, caption/hashtag copy
- Brand kit: name, website, logo, fonts, accent colour
- Batch ZIP export with `captions.csv`
- **Pin it** per card: download + copy caption + open Pinterest
- Graceful gradient fallback when Pollinations is rate-limited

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
- **Pin it**: saves + copies the caption, downloads 2× PNG and opens Pinterest's pin builder
- Product batch ZIP with 2× PNGs + `captions.csv`

**App**
- No sign-up, no server, no tracking
- Autosave to `localStorage`; product studio state in IndexedDB
- Responsive desktop + mobile layout
- ~461 kB JS bundle (~139 kB gzipped), lazy-loaded jsZip (~98 kB / 30 kB gzipped),
  self-hosted fonts, works offline after first load

---

## 5. Privacy & limits

- Designs, uploads, and settings stay in this browser (`localStorage`).
- Product photos, model photos, options, and brand kit stay in IndexedDB (`pinforge-studio`).
- AI copy only leaves the browser if you add your own provider key.
- AI background prompts are sent to Pollinations (`image.pollinations.ai`) — no account needed.
- Free AI images can take 10–30 s. The free tier allows roughly **one image every 45 seconds**; if
  you hit the limit, PinForge falls back to studio gradients in the default product mode and tells
  you how to retry. Four-scene mode waits and shows progress.
- Because the app is static, nothing is stored on the server. Clearing site data clears designs and
  product studio state.
- For a public multi-user launch, proxy any paid AI keys through your own backend rather than
  shipping them to the browser.

---

## 6. Development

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

The script drives a real Chrome window, records the session, and writes
`docs/pinforge-walkthrough.mp4` plus a crisp `docs/walkthrough-poster.png`. It compresses each AI
wait, and if Pollinations is rate-limited it falls back to a built-in backdrop so the recording
always completes.

The default URL is `http://127.0.0.1:5180/`. If Vite is bound to `localhost` only, override it:

```bash
APP_URL=http://localhost:5180/ node scripts/make-walkthrough.mjs   # PowerShell: $env:APP_URL=...
```
