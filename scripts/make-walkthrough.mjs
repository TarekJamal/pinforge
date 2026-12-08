/**
 * Records a real browser walkthrough of PinForge and renders it to MP4.
 *
 *   npm run dev            (in one terminal)
 *   node scripts/make-walkthrough.mjs
 *
 * Requires puppeteer-core + ffmpeg-static (dev-only, installed with --no-save):
 *   npm i --no-save --no-package-lock puppeteer-core ffmpeg-static
 *
 * Output: docs/pinforge-walkthrough.mp4, docs/walkthrough-poster.png
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import puppeteer from 'puppeteer-core'
import ffmpegPath from 'ffmpeg-static'

const ROOT = process.cwd()
const DOCS = path.join(ROOT, 'docs')
// Keep the Chromium profile and scratch frames outside the project so Vite's
// file watcher never tries to watch a live browser cache.
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'pinforge-walkthrough-'))
const FRAMES = path.join(WORK, 'frames')
const DOWNLOADS = path.join(WORK, 'downloads')
const PROFILE = path.join(WORK, 'profile')
const APP_URL = process.env.APP_URL || 'http://127.0.0.1:5180/'
const CHROME =
  process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const WIDTH = 1600
const HEIGHT = 900

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

fs.mkdirSync(DOCS, { recursive: true })
fs.mkdirSync(FRAMES, { recursive: true })
fs.mkdirSync(DOWNLOADS, { recursive: true })

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  userDataDir: PROFILE,
  defaultViewport: { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 },
  args: [
    '--force-device-scale-factor=1',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--lang=en-US',
    '--window-size=1600,900',
  ],
})

const page = await browser.newPage()
page.setDefaultTimeout(25000)
page.on('console', (m) => {
  if (m.type() === 'error') console.log('[page error]', m.text())
})
page.on('pageerror', (e) => console.log('[page crash]', e.message))

// Downloads must land somewhere we can read.
const browserCdp = await browser.target().createCDPSession()
await browserCdp.send('Browser.setDownloadBehavior', {
  behavior: 'allow',
  downloadPath: DOWNLOADS,
  eventsEnabled: true,
})

await page.goto(APP_URL, { waitUntil: 'networkidle0', timeout: 60000 })
await page.evaluate(() => document.fonts.ready)
await sleep(400)

/* ------------------------------------------------------------------ */
/* Demo chrome: cursor, caption bar, intro / outro cards               */
/* ------------------------------------------------------------------ */

await page.addStyleTag({
  content: `
  #__cap{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);display:flex;align-items:center;gap:12px;
    padding:12px 22px 12px 14px;border-radius:999px;background:rgba(23,19,31,.94);color:#fdf7ee;
    font:600 19px/1.35 Inter,system-ui,sans-serif;box-shadow:0 18px 44px -18px rgba(0,0,0,.65),0 0 0 1px rgba(255,255,255,.08);
    z-index:2147483640;pointer-events:none;opacity:0;transition:opacity .35s ease;max-width:84vw;backdrop-filter:blur(8px)}
  #__capStep{display:grid;place-items:center;width:30px;height:30px;flex:none;border-radius:999px;
    background:#e8365d;color:#fff;font:800 15px/1 "Archivo Black",Inter,sans-serif}
  #__cursor{position:fixed;left:-60px;top:-60px;width:24px;height:24px;z-index:2147483647;pointer-events:none;
    transform:translate(-4px,-2px);filter:drop-shadow(0 3px 4px rgba(0,0,0,.45))}
  #__cursor svg{transition:transform .12s ease;transform-origin:4px 2px}
  #__cursor.press svg{transform:scale(.82)}
  #__ripple{position:fixed;width:14px;height:14px;border-radius:999px;border:2px solid #e8365d;z-index:2147483646;
    pointer-events:none;transform:translate(-50%,-50%);animation:__pop .55s ease-out forwards}
  @keyframes __pop{from{opacity:.9;width:14px;height:14px}to{opacity:0;width:60px;height:60px}}
  #__intro,#__outro,#__finale{position:fixed;inset:0;z-index:2147483645;display:grid;place-items:center;
    transition:opacity .45s ease;font-family:Inter,system-ui,sans-serif}
  #__intro{background:radial-gradient(1100px 620px at 50% -12%,#fff4ea 0%,#f7f4ef 52%,#ece4d8 100%)}
  #__outro{background:radial-gradient(1100px 620px at 50% -12%,#2a2439 0%,#1b1723 55%,#121019 100%);color:#fdf7ee}
  #__finale{background:rgba(16,13,21,.94);backdrop-filter:blur(10px);color:#fdf7ee}
  #__finale img{max-height:74vh;width:auto;border-radius:6px;box-shadow:0 40px 90px -30px rgba(0,0,0,.9)}
  #__intro .fade,#__outro .fade{animation:__rise .7s ease both}
  @keyframes __rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
  `,
})

await page.evaluate(() => {
  const cursor = document.createElement('div')
  cursor.id = '__cursor'
  cursor.innerHTML =
    '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M5 2.5l13.5 8.6-6.1 1.4L8.6 19z" fill="#fff" stroke="#1b1723" stroke-width="1.6" stroke-linejoin="round"/></svg>'
  document.body.appendChild(cursor)

  window.addEventListener(
    'mousemove',
    (e) => {
      cursor.style.left = e.clientX + 'px'
      cursor.style.top = e.clientY + 'px'
    },
    { passive: true },
  )
  window.addEventListener('mousedown', (e) => {
    cursor.classList.add('press')
    const ripple = document.createElement('div')
    ripple.id = '__ripple'
    ripple.style.left = e.clientX + 'px'
    ripple.style.top = e.clientY + 'px'
    document.body.appendChild(ripple)
    setTimeout(() => ripple.remove(), 600)
  })
  window.addEventListener('mouseup', () => cursor.classList.remove('press'))

  const cap = document.createElement('div')
  cap.id = '__cap'
  cap.innerHTML = '<span id="__capStep">1</span><span id="__capText"></span>'
  document.body.appendChild(cap)
})

async function caption(step, text) {
  await page.evaluate(
    ({ step, text }) => {
      const box = document.getElementById('__cap')
      document.getElementById('__capStep').textContent = String(step)
      document.getElementById('__capText').textContent = text
      box.style.opacity = '1'
    },
    { step, text },
  )
}

async function hideCaption() {
  await page.evaluate(() => {
    const box = document.getElementById('__cap')
    if (box) box.style.opacity = '0'
  })
}

async function showIntro() {
  await page.evaluate(() => {
    const el = document.createElement('div')
    el.id = '__intro'
    el.innerHTML = `
      <div style="text-align:center;max-width:1040px;padding:40px">
        <div class="fade" style="display:inline-flex;gap:10px;align-items:center;padding:8px 16px;border-radius:999px;
          background:#fff;border:1px solid #e5ddd1;color:#5b5568;font:700 12px/1 Inter,sans-serif;letter-spacing:.14em">
          <span style="width:8px;height:8px;border-radius:999px;background:#e8365d"></span>
          FREE · NO SIGN-UP · NO CANVA
        </div>
        <div class="fade" style="margin-top:22px;font:400 108px/0.95 'Archivo Black',Inter,sans-serif;letter-spacing:-4px;color:#1b1723">
          PinForge<span style="color:#e8365d">.</span>
        </div>
        <div class="fade" style="margin-top:18px;font:500 27px/1.4 Inter,sans-serif;color:#514a5f;max-width:760px;margin-left:auto;margin-right:auto">
          Templates, AI copy, AI scenes — and a whole product batch from your photos.
        </div>
        <div class="fade" style="margin-top:30px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap;font:600 14px/1 Inter,sans-serif;color:#1b1723">
          ${['AI copy', 'AI backgrounds', '10 templates', 'Product pin batches', '2000 × 3000 export']
            .map(
              (t) =>
                `<span style="padding:10px 16px;border-radius:999px;background:#fff;border:1px solid #e5ddd1">${t}</span>`,
            )
            .join('')}
        </div>
      </div>`
    document.body.appendChild(el)
  })
}

async function hideIntro() {
  await page.evaluate(() => {
    const el = document.getElementById('__intro')
    if (!el) return
    el.style.opacity = '0'
    setTimeout(() => el.remove(), 500)
  })
}

async function showFinale(base64) {
  await page.evaluate((b64) => {
    const el = document.createElement('div')
    el.id = '__finale'
    el.style.opacity = '0'
    el.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;gap:18px">
        <div style="font:700 13px/1 Inter,sans-serif;letter-spacing:.16em;color:#ddf06b">EXPORTED · 2000 × 3000 PX</div>
        <img src="data:image/png;base64,${b64}" alt="Exported pin" />
        <div style="font:600 20px/1.4 Inter,sans-serif;color:#fdf7ee">Pinterest-ready. No watermark. No sign-up.</div>
      </div>`
    document.body.appendChild(el)
    requestAnimationFrame(() => (el.style.opacity = '1'))
  }, base64)
}

async function showOutro() {
  await page.evaluate(() => {
    const el = document.createElement('div')
    el.id = '__outro'
    el.style.opacity = '0'
    const steps = [
      'Push this folder to a GitHub repository',
      'Render → New → Static Site → connect the repo',
      'Build command:  npm ci && npm run build',
      'Publish directory:  dist',
      'render.yaml is already included — hit Deploy',
    ]
    el.innerHTML = `
      <div style="display:grid;grid-template-columns:1.05fr .95fr;gap:56px;align-items:center;max-width:1240px;padding:40px">
        <div>
          <div class="fade" style="font:700 12px/1 Inter,sans-serif;letter-spacing:.18em;color:#ddf06b">DEPLOY IN ~5 MINUTES</div>
          <div class="fade" style="margin-top:16px;font:400 62px/1.02 'Archivo Black',Inter,sans-serif;letter-spacing:-2px">
            Publish it free<br/>on <span style="color:#e8365d">Render</span>.
          </div>
          <div class="fade" style="margin-top:18px;font:400 19px/1.5 Inter,sans-serif;color:#b9b2c6;max-width:440px">
            Static hosting, automatic HTTPS and a free <span style="color:#fdf7ee">onrender.com</span> URL.
            The included <span style="color:#fdf7ee">render.yaml</span> does the configuration for you.
          </div>
        </div>
        <div class="fade" style="display:flex;flex-direction:column;gap:12px">
          ${steps
            .map(
              (s, i) => `
            <div style="display:flex;gap:14px;align-items:flex-start;padding:14px 16px;border-radius:14px;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.09)">
              <span style="display:grid;place-items:center;width:26px;height:26px;flex:none;border-radius:999px;background:#ddf06b;color:#1b1723;font:800 13px/1 Inter,sans-serif">${i + 1}</span>
              <span style="font:500 15.5px/1.45 Inter,sans-serif;color:#efe9f6">${s}</span>
            </div>`,
            )
            .join('')}
        </div>
      </div>`
    document.body.appendChild(el)
    requestAnimationFrame(() => (el.style.opacity = '1'))
  })
}

/* ------------------------------------------------------------------ */
/* Interaction helpers                                                 */
/* ------------------------------------------------------------------ */

async function findRect(selector, text, { exact = false, index = 0, scroll = true } = {}) {
  return page.evaluate(
    ({ selector, text, exact, index, scroll }) => {
      const els = [...document.querySelectorAll(selector)].filter((el) => {
        if (el.offsetParent === null) return false
        const t = (el.textContent || '').replace(/\s+/g, ' ').trim()
        return exact ? t === text : t.includes(text)
      })
      const el = els[index]
      if (!el) return null
      if (scroll) el.scrollIntoView({ block: 'center', inline: 'center' })
      const r = el.getBoundingClientRect()
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }
    },
    { selector, text, exact, index, scroll },
  )
}

async function moveTo(point, steps = 16) {
  await page.mouse.move(point.x, point.y, { steps })
  await sleep(200)
}

async function clickPoint(point) {
  await moveTo(point)
  await sleep(120)
  await page.mouse.down()
  await sleep(80)
  await page.mouse.up()
}

async function clickText(selector, text, opts = {}) {
  const r = await findRect(selector, text, opts)
  if (!r) throw new Error(`Could not find "${text}" in ${selector}`)
  await clickPoint(r)
  await sleep(opts.after ?? 450)
  return r
}

// Focus a textarea / input and replace its value with visible typing.
async function typeInElement(selector, text, { contains, clear = true } = {}) {
  const point = await page.evaluate(
    ({ selector, contains }) => {
      const els = [...document.querySelectorAll(selector)].filter((el) => el.offsetParent !== null)
      const el = contains
        ? els.find((n) => (n.value || n.textContent || '').includes(contains))
        : els[0]
      if (!el) return null
      el.focus()
      const r = el.getBoundingClientRect()
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
    },
    { selector, contains },
  )
  if (!point) throw new Error(`No editable element for ${selector}`)
  await clickPoint(point)
  await sleep(150)
  if (clear) {
    await page.keyboard.down('Control')
    await page.keyboard.press('KeyA')
    await page.keyboard.up('Control')
    await page.keyboard.press('Backspace')
    await sleep(120)
  }
  await page.keyboard.type(text, { delay: 34 })
  await sleep(250)
}

/* ------------------------------------------------------------------ */
/* Product fixtures                                                    */
/* ------------------------------------------------------------------ */

// Draw three flat product photos on white so the browser cutout has
// something realistic to remove, and the demo copy reads well.
async function makeProductFixtures() {
  const images = await page.evaluate(() => {
    const draw = (kind, body, accent) => {
      const canvas = document.createElement('canvas')
      canvas.width = 900
      canvas.height = 1100
      const g = canvas.getContext('2d')
      g.fillStyle = '#ffffff'
      g.fillRect(0, 0, canvas.width, canvas.height)
      g.fillStyle = body
      if (kind === 'bag') {
        g.fillRect(250, 330, 400, 470)
        g.fillRect(330, 230, 240, 140)
        g.fillStyle = accent
        g.fillRect(300, 610, 300, 90)
        g.fillRect(330, 250, 240, 40)
      } else if (kind === 'bottle') {
        g.fillRect(330, 300, 240, 620)
        g.fillRect(380, 180, 140, 140)
        g.fillStyle = accent
        g.fillRect(360, 470, 180, 180)
        g.fillStyle = body
        g.beginPath()
        g.arc(450, 185, 70, Math.PI, 0)
        g.fill()
      } else {
        g.fillRect(220, 420, 460, 420)
        g.beginPath()
        g.arc(700, 575, 75, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = accent
        g.fillRect(220, 420, 460, 80)
      }
      g.strokeStyle = 'rgba(228, 218, 204, 0.9)'
      g.lineWidth = 6
      g.beginPath()
      g.ellipse(450, 930, 290, 30, 0, 0, Math.PI * 2)
      g.stroke()
      return canvas.toDataURL('image/png').split(',')[1]
    }
    return [
      draw('bag', '#2e6f8e', '#e8b04b'),
      draw('bottle', '#7a5aa8', '#d8c27a'),
      draw('mug', '#c25b45', '#f2d9c4'),
    ]
  })
  const names = ['everyday-backpack.png', 'travel-bottle.png', 'ceramic-mug.png']
  return images.map((b64, index) => {
    const file = path.join(WORK, names[index])
    fs.writeFileSync(file, Buffer.from(b64, 'base64'))
    return file
  })
}

async function scrollModalTo(position) {
  await page.evaluate(({ position }) => {
    const body = document.querySelector('[role="dialog"] .scroll-thin')
    if (!body) return
    body.scrollTo({
      top: position === 'end' ? body.scrollHeight : position,
      behavior: 'smooth',
    })
  }, { position })
  await sleep(850)
}

async function scrollModalToHeading(text) {
  await page.evaluate(({ text }) => {
    const body = document.querySelector('[role="dialog"] .scroll-thin')
    if (!body) return
    const heading = [...body.querySelectorAll('h3')].find((node) =>
      node.textContent.includes(text),
    )
    if (heading) heading.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, { text })
  await sleep(850)
}

/* ------------------------------------------------------------------ */
/* Recording                                                           */
/* ------------------------------------------------------------------ */

const cdp = await page.createCDPSession()
const frames = []
let recording = false
let startedAt = 0

cdp.on('Page.screencastFrame', async ({ data, sessionId }) => {
  const idx = frames.length
  const file = path.join(FRAMES, `f${String(idx).padStart(5, '0')}.jpg`)
  try {
    fs.writeFileSync(file, Buffer.from(data, 'base64'))
    frames.push({ file, t: Date.now() - startedAt })
  } catch (err) {
    console.error('frame write failed', err.message)
  }
  cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
})

await showIntro()
await caption(0, '')
await page.evaluate(() => (document.getElementById('__cap').style.opacity = '0'))
await sleep(350)

startedAt = Date.now()
recording = true
await cdp.send('Page.startScreencast', {
  format: 'jpeg',
  quality: 92,
  maxWidth: WIDTH,
  maxHeight: HEIGHT,
  everyNthFrame: 1,
})

const marks = {}
let posterCaptured = false

try {
  // 1 · Intro
  await sleep(4200)
  await hideIntro()
  await sleep(600)

  // 2 · Template
  await caption(1, 'Pick a template — 10 layouts, every layer editable.')
  await sleep(500)
  await clickText('.thumb-card', 'Recipe Card', { after: 600 })
  await sleep(1400)

  // 3 · AI copy
  await caption(2, 'Describe your idea. No key, no account.')
  await clickText('button', 'AI copy', { exact: true, after: 700 })
  await sleep(400)
  await typeInElement('[role="dialog"] textarea', 'sourdough bread for beginners', { clear: true })
  await caption(2, 'Pick a tone and goal, then generate three angles.')
  await sleep(500)
  await clickText('[role="dialog"] button', 'Generate 3 versions', { after: 900 })
  await sleep(1200)
  await caption(3, 'Headline, subtitle, CTA, caption and hashtags — done.')
  await sleep(1300)
  await clickText('[role="dialog"] button', 'Use this copy', { index: 0, after: 900 })
  await caption(3, 'One click — and the type re-fits the layout.')
  await sleep(900)
  await clickText('[role="dialog"] button', 'Close', { exact: true, after: 800 })

  // 4 · AI background
  await caption(4, 'Paint a custom background with AI.')
  await clickText('.panel-tab', 'AI', { exact: true, after: 700 })
  await typeInElement('textarea', 'warm linen table with sourdough bread and eucalyptus', {
    contains: 'sunlit',
    clear: true,
  })
  await sleep(300)
  marks.bgStart = (Date.now() - startedAt) / 1000
  await caption(4, 'Free via Pollinations — usually 10–30 seconds (sped up).')

  // Pollinations is a shared free service and can answer 402/403/429/503 under
  // load. Try twice, then fall back to a built-in gradient so the tour finishes.
  let bgApplied = false
  for (let attempt = 1; attempt <= 2 && !bgApplied; attempt++) {
    await clickText('button', 'Generate background', { after: 300 })
    await sleep(700)
    try {
      const handle = await page.waitForFunction(
        () => {
          const bg = document.querySelector('#pin-export-node .pin-bg')
          if (bg && /url\(/.test(bg.style.backgroundImage)) return 'ok'
          const toast = [...document.querySelectorAll('.toast')].map((t) => t.textContent).join(' ')
          return /could not|returned \d|try again|cooling down/i.test(toast) ? 'err' : false
        },
        { timeout: 60000, polling: 400 },
      )
      bgApplied = (await handle.jsonValue()) === 'ok'
    } catch {
      bgApplied = false
    }
    if (!bgApplied && attempt < 2) {
      await caption(4, 'Free AI slot is busy — trying once more.')
      await sleep(15000)
    }
  }
  marks.bgEnd = (Date.now() - startedAt) / 1000
  await sleep(600)
  if (bgApplied) {
    await caption(4, 'Applied — and the free-tier watermark is cropped out.')
  } else {
    await caption(4, 'Free AI is busy — built-in backdrops still work.')
    await clickText('.panel-tab', 'Backdrop', { exact: true, after: 600 })
    await clickText('button', 'Gradient', { exact: true, after: 500 })
    await clickText('button', 'Mint', { exact: true, after: 800 })
    await caption(4, 'One click — and the text stays perfectly legible.')
  }
  await sleep(1500)

  // 5 · Editing
  await caption(5, 'Drag, resize, rotate — or restyle in the inspector.')
  const title = await page.evaluate(() => {
    const el = [...document.querySelectorAll('#pin-export-node [data-element-id]')].find((n) =>
      /Sourdough/i.test(n.textContent || ''),
    )
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  })
  if (!title) throw new Error('Title element not found')
  await clickPoint(title)
  await sleep(700)
  await page.mouse.move(title.x, title.y, { steps: 8 })
  await page.mouse.down()
  await sleep(150)
  await page.mouse.move(title.x + 58, title.y + 14, { steps: 22 })
  await sleep(500)
  await page.mouse.up()
  await sleep(900)

  // 6 · Product Pin Studio
  await caption(6, 'Now a full product batch — straight from photos.')
  await clickText('button', 'Product pin', { exact: true, after: 1000 })
  await page.waitForSelector('[role="dialog"]', { timeout: 15000 })
  const fixtures = await makeProductFixtures()
  const productInput = await page.$('[role="dialog"] input[type=file][multiple]')
  if (!productInput) throw new Error('Product photo input not found')
  await productInput.uploadFile(...fixtures)
  await caption(6, 'Upload 1–5 photos. Backgrounds are cut out in the browser.')
  await page.waitForFunction(
    () => {
      const dialog = document.querySelector('[role="dialog"]')
      if (!dialog) return false
      const badges = [...dialog.querySelectorAll('.cutout-checker span')].filter((node) =>
        /cut out|original/i.test(node.textContent || ''),
      )
      const cut = badges.filter((node) => /cut out/i.test(node.textContent || '')).length
      return /3\/5/.test(dialog.innerText) && cut === 3
    },
    { timeout: 45000, polling: 400 },
  )
  await sleep(900)

  await scrollModalToHeading('Look and format')
  await caption(7, 'Pick a look, a scene and up to four layouts.')
  await clickText('[role="dialog"] button', 'Side by side', { exact: true, after: 260 })
  await clickText('[role="dialog"] button', '3-up collage', { exact: true, after: 260 })
  await clickText('[role="dialog"] button', 'Before / after', { exact: true, after: 260 })
  await clickText('[role="dialog"] button', 'Promo badge', { exact: true, after: 650 })
  await typeInElement(
    '[role="dialog"] input[placeholder^="e.g. school backpack"]',
    'everyday carry, travel, gifts',
    { clear: true },
  )
  await sleep(350)

  await scrollModalToHeading('Scene')
  await caption(7, 'One free AI scene powers all four layouts.')
  await clickText('[role="dialog"] button', 'Modern office', { after: 550 })
  await sleep(500)

  await scrollModalTo('end')
  await caption(8, 'One scene, four layouts — plus SEO copy per pin.')
  await sleep(650)
  marks.productStart = (Date.now() - startedAt) / 1000
  await clickText('[role="dialog"] button', 'Create 4 pins', { after: 350 })
  await caption(8, 'Composing four pins with titles, captions and hashtags…')
  await page.waitForFunction(
    () => {
      const dialog = document.querySelector('[role="dialog"]')
      return Boolean(dialog && /product pins ready/i.test(dialog.innerText))
    },
    { timeout: 150000, polling: 500 },
  )
  marks.productEnd = (Date.now() - startedAt) / 1000
  await sleep(900)

  await scrollModalTo(0)
  await caption(9, 'Four ready-to-post pins — edit copy, regenerate, or export.')
  await sleep(1600)

  // Crisp still for the README poster while the results grid is visible.
  try {
    await page.evaluate(() => {
      const cursor = document.getElementById('__cursor')
      if (cursor) cursor.style.opacity = '0'
    })
    await page.screenshot({ path: path.join(DOCS, 'walkthrough-poster.png') })
    posterCaptured = true
  } catch {
    // Keep the recorded frame poster fallback below.
  }
  await page.evaluate(() => {
    const cursor = document.getElementById('__cursor')
    if (cursor) cursor.style.opacity = '1'
  })

  await caption(9, 'Send one to the editor, or download the batch as a ZIP.')
  await sleep(1100)
  await clickText('[role="dialog"] article button', 'Use this pin', { after: 700 })
  await page.waitForFunction(() => !document.querySelector('[role="dialog"]'), {
    timeout: 15000,
    polling: 200,
  })
  await sleep(1300)
  await caption(10, 'The pin opens fully editable — layers, type, colours and caption.')
  await sleep(1500)

  // 7 · Export at 2×
  await caption(11, 'Export at 2× — 2000 × 3000 px, PNG or JPG.')
  await clickText('button', 'Export pin', { after: 900 })
  await sleep(600)
  const before = new Set(fs.readdirSync(DOWNLOADS))
  await clickText('button', 'Download pin', { after: 300 })
  await caption(11, 'Caption and hashtags are saved with the pin.')
  const deadline = Date.now() + 45000
  let downloaded = null
  while (Date.now() < deadline) {
    const now = fs.readdirSync(DOWNLOADS).filter((f) => /\.(png|jpg)$/i.test(f) && !before.has(f))
    if (now.length) {
      const f = path.join(DOWNLOADS, now[0])
      if (fs.statSync(f).size > 1000) {
        downloaded = f
        break
      }
    }
    await sleep(300)
  }
  if (!downloaded) throw new Error('Download did not complete')
  await sleep(700)
  await hideCaption()
  await clickText('[role="dialog"] button', 'Cancel', { exact: true, after: 500 })

  // 8 · Finale
  const b64 = fs.readFileSync(downloaded).toString('base64')
  await showFinale(b64)
  await sleep(4800)

  // 8 · Outro
  await page.evaluate(() => document.getElementById('__finale')?.remove())
  await showOutro()
  await sleep(9500)
  await page.evaluate(() => {
    const el = document.getElementById('__outro')
    if (el) el.style.opacity = '0'
  })
  await sleep(600)
} catch (err) {
  console.error('Walkthrough failed:', err)
  marks.error = String(err?.message || err)
} finally {
  await cdp.send('Page.stopScreencast').catch(() => {})
  recording = false
  await sleep(300)
}

await browser.close()

/* ------------------------------------------------------------------ */
/* Encode                                                              */
/* ------------------------------------------------------------------ */

if (frames.length < 10) {
  console.error('Not enough frames were captured:', frames.length)
  process.exit(1)
}

const lastT = frames[frames.length - 1].t
const totalSeconds = lastT / 1000 + 1.2
const listPath = path.join(WORK, 'frames.txt')
let list = ''
for (let i = 0; i < frames.length; i++) {
  const next = i + 1 < frames.length ? frames[i + 1].t : lastT + 1200
  const dur = Math.max(0.001, (next - frames[i].t) / 1000)
  list += `file '${frames[i].file.replace(/\\/g, '/')}'\nduration ${dur.toFixed(4)}\n`
}
list += `file '${frames[frames.length - 1].file.replace(/\\/g, '/')}'\n`
fs.writeFileSync(listPath, list)

// Compress each long AI wait down to roughly three seconds.
const ranges = []
const addRange = (start, end) => {
  if (typeof start === 'number' && typeof end === 'number' && end - start > 0.8) {
    const duration = end - start
    ranges.push({ start, end, speed: Math.min(24, Math.max(1, duration / 3.2)) })
  }
}
addRange(marks.bgStart, marks.bgEnd)
addRange(marks.productStart, marks.productEnd)
ranges.sort((a, b) => a.start - b.start)

const parts = []
let cursor = 0
for (const range of ranges) {
  const start = Math.max(cursor, Math.min(range.start, totalSeconds))
  if (start - cursor > 0.05) parts.push({ from: cursor, to: start, speed: 1 })
  const end = Math.max(start + 0.05, Math.min(range.end, totalSeconds))
  parts.push({ from: start, to: end, speed: range.speed })
  cursor = end
}
if (totalSeconds - cursor > 0.05) parts.push({ from: cursor, to: totalSeconds, speed: 1 })

let filter
if (parts.length > 1) {
  const split = parts.map((_, index) => `[p${index}]`).join('')
  const trims = parts
    .map((part, index) => {
      const pts = part.speed === 1 ? 'PTS-STARTPTS' : `(PTS-STARTPTS)/${part.speed.toFixed(2)}`
      return `[p${index}]trim=${part.from.toFixed(3)}:${part.to.toFixed(3)},setpts=${pts}[v${index}]`
    })
    .join(';')
  const concatIn = parts.map((_, index) => `[v${index}]`).join('')
  filter = `[0:v]fps=30,split=${parts.length}${split};${trims};${concatIn}concat=n=${parts.length}:v=1:a=0,format=yuv420p[v]`
} else {
  filter = `[0:v]fps=30,format=yuv420p[v]`
}

const outFile = path.join(DOCS, 'pinforge-walkthrough.mp4')
const ff = spawnSync(
  ffmpegPath,
  [
    '-y',
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    listPath,
    '-filter_complex',
    filter,
    '-map',
    '[v]',
    '-c:v',
    'libx264',
    '-preset',
    'medium',
    '-crf',
    '21',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    '-an',
    outFile,
  ],
  { stdio: 'inherit' },
)
if (ff.status !== 0) {
  console.error('ffmpeg failed')
  process.exit(1)
}

if (!posterCaptured) {
  spawnSync(
    ffmpegPath,
    ['-y', '-ss', '5', '-i', outFile, '-frames:v', '1', '-update', '1', path.join(DOCS, 'walkthrough-poster.png')],
    { stdio: 'inherit' },
  )
}

const size = fs.statSync(outFile).size
const speedNote = ranges.length
  ? ` (AI waits compressed: ${ranges
      .map(
        (range) =>
          `${(range.end - range.start).toFixed(1)}s→${((range.end - range.start) / range.speed).toFixed(1)}s`,
      )
      .join(', ')})`
  : ''
console.log(
  `\nRecorded ${frames.length} frames · ${totalSeconds.toFixed(1)}s raw${speedNote}\n` +
    `Video: ${outFile} (${(size / 1024 / 1024).toFixed(1)} MB)`,
)
try {
  fs.rmSync(WORK, { recursive: true, force: true })
} catch {
  // A lingering browser handle can keep the temp profile locked; harmless.
}
