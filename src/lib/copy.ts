import type { PinCopy } from '../types'

export type Tone = 'friendly' | 'bold' | 'cozy' | 'luxe' | 'playful'
export type Goal = 'traffic' | 'sales' | 'email' | 'followers' | 'saves'
export type Format = 'auto' | 'howto' | 'listicle' | 'guide' | 'quote' | 'product'

export interface CopyInput {
  topic: string
  audience?: string
  tone: Tone
  goal: Goal
  format: Format
}

const SMALL_WORDS = new Set([
  'a', 'an', 'the', 'and', 'but', 'or', 'for', 'nor', 'on', 'at', 'to', 'by', 'in',
  'of', 'up', 'as', 'is', 'if', 'so', 'vs', 'via', 'with', 'from', 'into', 'over',
])

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'for', 'to', 'of', 'in', 'on', 'at', 'by',
  'with', 'from', 'your', 'my', 'our', 'how', 'what', 'why', 'when', 'where', 'is',
  'are', 'be', 'do', 'does', 'this', 'that', 'it', 'you', 'we', 'i', 'best', 'easy',
  'free', 'new', 'more', 'that', 'these', 'those', 'about', 'into', 'without',
])

const VERBS = [
  'make', 'bake', 'cook', 'start', 'build', 'grow', 'write', 'create', 'plan',
  'learn', 'launch', 'decorate', 'organize', 'style', 'take', 'edit', 'design',
  'sell', 'save', 'clean', 'host', 'train', 'teach', 'read', 'get', 'find', 'use',
  'dress', 'travel', 'budget', 'manage', 'improve', 'boost', 'earn', 'knit', 'paint',
]

function titleCase(value: string): string {
  const words = value.trim().split(/\s+/)
  return words
    .map((word, i) => {
      const lower = word.toLowerCase()
      if (i > 0 && i < words.length - 1 && SMALL_WORDS.has(lower)) return lower
      if (/^[A-Z0-9&+.'-]{2,}$/.test(word) && /\d/.test(word)) return word
      return lower.charAt(0).toUpperCase() + lower.slice(1)
    })
    .join(' ')
}

function sentenceCase(value: string): string {
  const trimmed = value.trim()
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
}

function stripPunct(value: string): string {
  return value.trim().replace(/[.!?;:'"“”]+$/g, '').replace(/\s+/g, ' ')
}

function trimToWords(value: string, max: number): string {
  const words = value.trim().split(/\s+/)
  return words.length > max ? words.slice(0, max).join(' ') : value.trim()
}

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pick<T>(items: T[], random: () => number): T {
  return items[Math.floor(random() * items.length)]
}

interface Derived {
  raw: string
  startsHowTo: boolean
  rest: string
  core: string
  object: string
  display: string
  lower: string
  audience: string
  format: Exclude<Format, 'auto'>
  isProduct: boolean
}

function derive(input: CopyInput): Derived {
  const raw = stripPunct(input.topic || 'your next big idea')
  const startsHowTo = /^how\s+to\s+/i.test(raw)
  const rest = stripPunct(raw.replace(/^how\s+to\s+/i, ''))
  let core = rest
  let audience = (input.audience ?? '').trim()

  const audienceMatch = core.match(/\s+for\s+([a-z][a-z\s-]{2,34})$/i)
  if (audienceMatch) {
    if (!audience) audience = audienceMatch[1].trim()
    core = stripPunct(core.slice(0, audienceMatch.index))
  }
  core = core.replace(/\s+(101|guide|tips|ideas)$/i, '').trim() || rest
  core = trimToWords(core, 8)

  const first = core.split(/\s+/)[0]?.toLowerCase() ?? ''
  const object = VERBS.includes(first)
    ? stripPunct(core.split(/\s+/).slice(1).join(' ')) || core
    : core

  let format: Exclude<Format, 'auto'>
  if (input.format !== 'auto') format = input.format
  else if (/^(how\s+to|start|make|build|grow)/i.test(raw)) format = 'howto'
  else if (/^\d+\s/.test(raw)) format = 'listicle'
  else if (/(quote|affirmation|reminder|mantra)/i.test(raw)) format = 'quote'
  else if (/(shop|product|collection|drop|launch|sale|brand)/i.test(raw)) format = 'product'
  else if (/(dinner|recipe|idea|tips|list|things|ways)/i.test(raw)) format = 'listicle'
  else format = 'guide'

  return {
    raw,
    startsHowTo,
    rest,
    core,
    object,
    display: titleCase(trimToWords(core, 6)),
    lower: core.toLowerCase(),
    audience,
    format,
    isProduct: format === 'product',
  }
}

function toneTitle(tone: Tone, d: Derived): string {
  const { display, rest, startsHowTo } = d
  switch (tone) {
    case 'cozy':
      return startsHowTo ? `A Slow, Simple Way to ${d.rest}` : `A Slow, Simple Guide to ${display}`
    case 'luxe':
      return startsHowTo ? `An Elevated Approach to ${rest}` : `The Quiet Luxury of ${display}`
    case 'bold':
      return startsHowTo ? `How to ${rest} Without the Fluff` : `Stop Overthinking ${display}`
    case 'playful':
      return startsHowTo ? `How to ${rest}, But Make It Fun` : `${display}, But Make It Easy`
    default:
      return startsHowTo ? `A Friendlier Way to ${rest}` : `A Friendly Guide to ${display}`
  }
}

function titles(d: Derived, tone: Tone, random: () => number): [string, string, string] {
  const { display, rest, startsHowTo, object } = d
  const n = 5

  const promisePool = startsHowTo
    ? [
        `How to ${rest} Without the Guesswork`,
        `A Simpler Way to ${rest}`,
        `How to ${rest} (The Easy Way)`,
        `${rest}, Minus the Overwhelm`,
      ]
    : [
        `${display}, Simplified`,
        `The No-Stress Guide to ${display}`,
        `${display} That Fits Your Real Life`,
        `A Better Way to ${display}`,
      ]

  const curiosityPool = startsHowTo
    ? [
        `What I Wish I Knew Before I ${rest}`,
        `The Lazy Guide to ${rest}`,
        `${n} Things Nobody Tells You About ${object}`,
        `The Honest Truth About ${rest}`,
      ]
    : [
        `Everything I Wish I Knew About ${display}`,
        `${n} ${display} Mistakes to Stop Making`,
        `What Nobody Tells You About ${display}`,
        `The Honest Guide to ${display}`,
      ]

  const simplePool = startsHowTo
    ? [
        `${n} Simple Steps to ${rest}`,
        `Start Here: How to ${rest}`,
        `${rest} in ${n} Easy Steps`,
        `The Beginner's Way to ${rest}`,
      ]
    : [
        `${n} ${display} Tips That Actually Work`,
        `The Beginner's Guide to ${display}`,
        `Start Here: ${display}`,
        `${display} for Real Life`,
      ]

  const first = tone === 'bold' && !startsHowTo ? toneTitle(tone, d) : pick([toneTitle(tone, d), ...promisePool], random)
  const chosen = new Set<string>([trimToWords(first, 8)])
  const next = (pool: string[]) => {
    for (let i = 0; i < 8; i++) {
      const candidate = trimToWords(pick(pool, random), 8)
      if (!chosen.has(candidate)) {
        chosen.add(candidate)
        return candidate
      }
    }
    return trimToWords(pool[0], 8)
  }
  return [trimToWords(first, 8), next(curiosityPool), next(simplePool)]
}

function kickers(d: Derived, tone: Tone, random: () => number): string[] {
  const base =
    d.format === 'howto'
      ? ['STEP-BY-STEP GUIDE', 'BEGINNER FRIENDLY', 'THE EASY WAY', 'START HERE']
      : d.format === 'listicle'
        ? ['SAVE THIS LIST', '5 QUICK PICKS', 'IDEAS INSIDE', 'SAVE FOR LATER']
        : d.format === 'quote'
          ? ['A GENTLE REMINDER', 'NOTE TO SELF', 'WORDS TO KEEP', 'A LITTLE TRUTH']
          : d.format === 'product'
            ? ['THE EVERYDAY EDIT', 'NEW IN', 'SMALL BATCH', 'THE SHORTLIST']
            : ['THE HONEST GUIDE', 'READ THIS FIRST', 'THE DEEP DIVE', 'PRACTICAL MAGIC']

  const toneKicker =
    tone === 'cozy'
      ? ['SLOW & SIMPLE', 'A SOFT START']
      : tone === 'luxe'
        ? ['CONSIDERED LIVING', 'THE REFINED EDIT']
        : tone === 'bold'
          ? ['NO FLUFF', 'REAL TALK']
          : tone === 'playful'
            ? ['LET’S MAKE IT FUN', 'SAVE THIS ONE']
            : ['MADE FOR REAL LIFE', 'A LITTLE HELP']

  const pool = [...toneKicker, ...base]
  const first = pick(pool, random)
  const second = pick(pool.filter((k) => k !== first), random)
  return [first, second, pick(pool.filter((k) => k !== first && k !== second), random)]
}

function subtitles(d: Derived, tone: Tone, random: () => number): string[] {
  const audienceLine = d.audience ? `Made for ${d.audience}. ` : ''
  const benefit =
    tone === 'cozy'
      ? 'A slow, gentle approach that fits into real life.'
      : tone === 'luxe'
        ? 'Considered, elevated, and easier than it looks.'
        : tone === 'bold'
          ? 'No fluff. No filler. Just the part that actually works.'
          : tone === 'playful'
            ? 'Less overthinking, more doing — with a little fun on the side.'
            : 'The practical version of everything you have been meaning to try.'

  const lines = [
    `${audienceLine}No fancy tools, no guesswork — just a simple plan you can start today.`,
    `${benefit} ${audienceLine}Skip the trial and error.`,
    `${audienceLine}Everything you need to know, minus the overwhelm.`,
    'Small steps, real results — even on your busiest days.',
    'A short, honest guide for people with full calendars and big plans.',
  ]
  const chosen = pick(lines, random)
  return [chosen, pick(lines.filter((l) => l !== chosen), random), lines[(lines.indexOf(chosen) + 2) % lines.length]]
}

const CTA_BY_GOAL: Record<Goal, string[]> = {
  traffic: ['Read the full guide →', 'Get the whole guide →', 'Read the honest guide →'],
  sales: ['Shop the collection →', 'See the full drop →', 'Shop the edit →'],
  email: ['Get the free checklist →', 'Grab the free guide →', 'Send me the freebie →'],
  followers: ['Follow for more →', 'Save + follow for more →', 'Follow along →'],
  saves: ['Save this for later →', 'Save this pin →', 'Pin it for later →'],
}

function hashtags(d: Derived, goal: Goal): string[] {
  const words = d.lower
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w))
    .slice(0, 5)

  const compact = d.lower.replace(/[^a-z0-9]/g, '')
  const tags = new Set<string>()
  for (const w of words) tags.add(`#${w}`)
  if (compact.length > 5 && compact.length < 26) tags.add(`#${compact}`)
  const generics =
    goal === 'sales'
      ? ['#shopsmall', '#newfinds', '#everydayedit']
      : goal === 'email'
        ? ['#freebie', '#freeresource', '#creatorlife']
        : goal === 'followers'
          ? ['#creatortips', '#contentideas', '#pinterestcreator']
          : goal === 'traffic'
            ? ['#blogtips', '#pinterestmarketing', '#contentstrategy']
            : ['#pinterestinspo', '#savethisforlater', '#creativeideas']
  for (const g of generics) if (tags.size < 7) tags.add(g)
  return [...tags].slice(0, 7)
}

function description(d: Derived, title: string, subtitle: string, copy: string, tags: string[]): string {
  const inside =
    d.format === 'howto'
      ? 'the exact steps, the common mistakes, and the shortcuts that actually help'
      : d.format === 'listicle'
        ? 'all five ideas, the quick details, and the ones worth saving first'
        : d.format === 'product'
          ? 'the details, the sizing notes, and why it is worth the spot on your shelf'
          : 'the simple framework, the honest lessons, and the small shifts that add up'
  const audience = d.audience ? ` for ${d.audience}` : ''
  const body = `${title}. ${subtitle} Inside: ${inside}. Save this pin so you can come back to it, and follow${audience ? ` for more ${d.lower} ideas${audience}` : ' for more ideas like this'}. ${copy}`
  return `${body} ${tags.slice(0, 3).join(' ')}`.replace(/\s+/g, ' ').trim()
}

export function generateLocalCopy(input: CopyInput, seed = Date.now()): PinCopy[] {
  const d = derive(input)
  const random = mulberry32(seed + d.raw.length * 97 + input.tone.length * 13)
  const titleSet = titles(d, input.tone, random)
  const kickerSet = kickers(d, input.tone, random)
  const subtitleSet = subtitles(d, input.tone, random)
  const ctaSet = CTA_BY_GOAL[input.goal]
  const tags = hashtags(d, input.goal)

  return titleSet.map((title, i) => {
    const subtitle = subtitleSet[i] ?? subtitleSet[0]
    const kicker = kickerSet[i] ?? kickerSet[0]
    const cta = ctaSet[i % ctaSet.length]
    return {
      kicker,
      title,
      subtitle,
      cta,
      description: description(d, title, subtitle, cta, tags),
      hashtags: tags,
    }
  })
}
