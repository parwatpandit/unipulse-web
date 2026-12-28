import { endpoint } from './api'

export interface Lang {
  code: string
  name: string
  native: string
}

export const LANGS: Lang[] = [
  { code: 'ne', name: 'Nepali', native: 'नेपाली' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা' },
  { code: 'ur', name: 'Urdu', native: 'اردو' },
  { code: 'ar', name: 'Arabic', native: 'العربية' },
  { code: 'es', name: 'Spanish', native: 'Español' },
  { code: 'fr', name: 'French', native: 'Français' },
  { code: 'de', name: 'German', native: 'Deutsch' },
  { code: 'it', name: 'Italian', native: 'Italiano' },
  { code: 'pt', name: 'Portuguese', native: 'Português' },
  { code: 'zh-Hans', name: 'Chinese', native: '中文' },
  { code: 'ja', name: 'Japanese', native: '日本語' },
  { code: 'ko', name: 'Korean', native: '한국어' },
]

export const isRtl = (code: string) => code === 'ar' || code === 'ur'

const cache = new Map<string, string>()

/* Your function answers with { translated: "..." }. A few other shapes work too. */
function pick(d: unknown): string {
  if (typeof d === 'string') return d
  if (Array.isArray(d)) return pick(d[0])
  if (d && typeof d === 'object') {
    const o = d as Record<string, unknown>
    for (const k of ['translated', 'translation', 'translatedText', 'text', 'result']) {
      if (typeof o[k] === 'string') return o[k] as string
    }
  }
  return ''
}

export async function translateText(text: string, to: string): Promise<string> {
  const key = to + '\n' + text
  const hit = cache.get(key)
  if (hit) return hit
  const url = endpoint('translate')
  if (!url) throw new Error('Translator link is missing in config.js')
  const sep = url.includes('?') ? '&' : '?'
  const res = await fetch(`${url}${sep}text=${encodeURIComponent(text)}&to=${encodeURIComponent(to)}`)
  if (!res.ok) throw new Error('Translator error ' + res.status)
  const raw = await res.text()
  let out = ''
  try {
    out = pick(JSON.parse(raw))
  } catch {
    out = raw
  }
  out = out.trim()
  if (!out) throw new Error('Empty translation')
  cache.set(key, out)
  return out
}
