import type { PinCopy } from '../types'
import { generateLocalCopy, type CopyInput } from './copy'
import { urlToBackground } from './image'

export interface AiSettings {
  provider: string
  baseUrl: string
  apiKey: string
  model: string
}

export const PROVIDERS = [
  {
    id: 'openai',
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    help: 'Paste a key from platform.openai.com. It stays in this browser.',
  },
  {
    id: 'openrouter',
    label: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    model: 'openai/gpt-4o-mini',
    help: 'OpenRouter offers many models and a free tier. Create a key at openrouter.ai.',
  },
  {
    id: 'groq',
    label: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1',
    model: 'llama-3.3-70b-versatile',
    help: 'Very fast inference with a generous free tier at console.groq.com.',
  },
  {
    id: 'ollama',
    label: 'Ollama (local)',
    baseUrl: 'http://localhost:11434/v1',
    model: 'llama3.1',
    help: 'Runs on your machine. Start Ollama with OLLAMA_ORIGINS="*" so the browser can reach it.',
  },
  {
    id: 'custom',
    label: 'Custom endpoint',
    baseUrl: '',
    model: '',
    help: 'Any OpenAI-compatible /chat/completions endpoint.',
  },
] as const

export const DEFAULT_AI_SETTINGS: AiSettings = {
  provider: 'openai',
  baseUrl: 'https://api.openai.com/v1',
  apiKey: '',
  model: 'gpt-4o-mini',
}

export function aiEnabled(settings: AiSettings): boolean {
  return Boolean(settings.baseUrl.trim() && settings.model.trim() && (settings.apiKey.trim() || settings.provider === 'ollama'))
}

function extractJson(text: string): unknown {
  const cleaned = text.replace(/```(?:json)?/gi, '').trim()
  const start = cleaned.indexOf('{')
  const end = cleaned.lastIndexOf('}')
  if (start === -1 || end === -1 || end <= start) throw new Error('The model did not return JSON.')
  return JSON.parse(cleaned.slice(start, end + 1))
}

function normalizeCopy(value: unknown, fallback: PinCopy): PinCopy {
  const obj = (value ?? {}) as Record<string, unknown>
  const str = (key: string, fb: string) => {
    const v = obj[key]
    return typeof v === 'string' && v.trim() ? v.trim() : fb
  }
  const rawTags = Array.isArray(obj.hashtags) ? obj.hashtags : fallback.hashtags
  const hashtags = rawTags
    .filter((t): t is string => typeof t === 'string')
    .map((t) => (t.startsWith('#') ? t : `#${t}`).replace(/[^#\w-]/g, ''))
    .filter((t) => t.length > 2)
    .slice(0, 8)
  return {
    kicker: str('kicker', fallback.kicker),
    title: str('title', fallback.title),
    subtitle: str('subtitle', fallback.subtitle),
    cta: str('cta', fallback.cta),
    description: str('description', fallback.description),
    hashtags: hashtags.length ? hashtags : fallback.hashtags,
  }
}

const SYSTEM_PROMPT = `You are PinForge, a senior Pinterest strategist and direct-response copywriter.
Write scroll-stopping, honest Pinterest pin copy. Never invent fake discounts, fake credentials, or false claims.
Rules:
- Exactly 3 variations, each with a different angle (benefit-led, curiosity-led, simple/direct).
- kicker: 2-4 words, punchy, often uppercase.
- title: 3-8 words, specific, no clickbait lies. Use "\\n" only if a line break clearly helps.
- subtitle: 12-24 words, concrete and warm, no hashtags.
- cta: 2-6 words, action-first, may end with an arrow.
- description: 160-320 characters, natural keyword-rich Pinterest SEO, no hashtags inside.
- hashtags: 5-7 lowercase tags with the # included, relevant first.
- Match the requested tone and goal. Write like a human, not a marketer.
Return only JSON in exactly this shape:
{"variations":[{"kicker":"","title":"","subtitle":"","cta":"","description":"","hashtags":["#example"]}]}`

export async function generateCopyWithAi(
  settings: AiSettings,
  input: CopyInput,
  signal?: AbortSignal,
): Promise<PinCopy[]> {
  const fallback = generateLocalCopy(input)
  if (!aiEnabled(settings)) return fallback
  const url = `${settings.baseUrl.replace(/\/+$/, '')}/chat/completions`
  const body = {
    model: settings.model,
    temperature: 0.9,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: [
          `Topic: ${input.topic}`,
          `Audience: ${input.audience || 'general Pinterest audience'}`,
          `Tone: ${input.tone}`,
          `Goal: ${input.goal}`,
          `Format: ${input.format}`,
          'Write the 3 variations now. Return only the JSON object.',
        ].join('\n'),
      },
    ],
  }
  const res = await fetch(url, {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      ...(settings.apiKey ? { Authorization: `Bearer ${settings.apiKey}` } : {}),
    },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    let detail = ''
    try {
      const json = (await res.json()) as { error?: { message?: string } }
      detail = json.error?.message ?? ''
    } catch {
      /* ignore */
    }
    throw new Error(detail || `The AI provider returned ${res.status}.`)
  }
  const json = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> }
  const content = json.choices?.[0]?.message?.content
  if (!content) throw new Error('The AI provider sent an empty response.')
  const parsed = extractJson(content) as { variations?: unknown[] }
  if (!Array.isArray(parsed.variations) || parsed.variations.length === 0) {
    throw new Error('The AI response was missing variations.')
  }
  return parsed.variations
    .slice(0, 3)
    .map((v, i) => normalizeCopy(v, fallback[i % fallback.length]))
}

export async function testAiConnection(settings: AiSettings): Promise<string> {
  const url = `${settings.baseUrl.replace(/\/+$/, '')}/chat/completions`
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(settings.apiKey ? { Authorization: `Bearer ${settings.apiKey}` } : {}),
    },
    body: JSON.stringify({
      model: settings.model,
      max_tokens: 8,
      messages: [{ role: 'user', content: 'Say "ready" and nothing else.' }],
    }),
  })
  if (!res.ok) {
    let detail = ''
    try {
      const json = (await res.json()) as { error?: { message?: string } }
      detail = json.error?.message ?? ''
    } catch {
      /* ignore */
    }
    throw new Error(detail || `Connection failed with status ${res.status}.`)
  }
  const json = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> }
  return json.choices?.[0]?.message?.content?.trim() || 'Connected'
}

function targetDims(width: number, height: number) {
  const ratio = width / height
  const max = 1536
  let w: number
  let h: number
  if (ratio >= 1) {
    w = max
    h = Math.round(max / ratio)
  } else {
    h = max
    w = Math.round(max * ratio)
  }
  const even = (n: number) => Math.max(256, Math.round(n / 8) * 8)
  return { width: even(w), height: even(h) }
}

export interface BackgroundRequest {
  prompt: string
  styleModifier: string
  width: number
  height: number
  seed?: number
}

export async function generateAiBackground(
  req: BackgroundRequest,
  signal?: AbortSignal,
): Promise<string> {
  const { width, height } = targetDims(req.width, req.height)
  const seed = req.seed ?? Math.floor(Math.random() * 1_000_000)
  const prompt = [
    req.prompt.trim(),
    req.styleModifier,
    'vertical Pinterest pin background',
    'editorial photography, beautiful natural lighting, high detail, subtle film grain',
    'no text, no letters, no words, no watermark, no logo, no people looking at camera',
  ]
    .filter(Boolean)
    .join(', ')
  const url =
    `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}` +
    `?width=${width}&height=${height}&seed=${seed}&model=flux&nologo=true&safe=true`

  const timeout = new AbortController()
  const timer = setTimeout(() => timeout.abort(), 120_000)
  const onAbort = () => timeout.abort()
  signal?.addEventListener('abort', onAbort)
  try {
    const image = await urlToBackground(url, 1600, timeout.signal)
    return image.src
  } catch (err) {
    if (timeout.signal.aborted && !signal?.aborted) {
      throw new Error('The image took too long to generate. Try a simpler prompt.')
    }
    throw err
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onAbort)
  }
}
