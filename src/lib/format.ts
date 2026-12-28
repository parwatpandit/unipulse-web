/* "2h", "3d" ... from the Cosmos timestamp (_ts is in seconds) */
export function ago(ts?: number) {
  if (!ts) return ''
  const s = Math.max(0, Date.now() / 1000 - ts)
  if (s < 60) return 'now'
  if (s < 3600) return Math.floor(s / 60) + 'm'
  if (s < 86400) return Math.floor(s / 3600) + 'h'
  if (s < 86400 * 7) return Math.floor(s / 86400) + 'd'
  return new Date(ts * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export function hashStr(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/* soft colour pairs, used for avatars and text-only posts */
export const TINTS: [string, string][] = [
  ['#e3ebe7', '#b3bfb8'],
  ['#ffffff', '#b3bfb8'],
]
export const tintFor = (s: string) => TINTS[hashStr(s) % TINTS.length]

export function initials(name: string) {
  const p = name.trim().split(/\s+/)
  return ((p[0]?.[0] ?? '?') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase()
}

/* shrink big phone photos before upload: faster and cheaper */
export async function shrinkImage(file: File, max = 1600): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file
  try {
    const bmp = await createImageBitmap(file)
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height))
    if (k === 1 && file.size < 900_000) return file
    const c = document.createElement('canvas')
    c.width = Math.round(bmp.width * k)
    c.height = Math.round(bmp.height * k)
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', 0.86))
    if (!blob) return file
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' })
  } catch {
    return file
  }
}

/* a 1x1 picture, used when someone posts words only */
export function emptyImage(): Promise<File> {
  return new Promise((resolve) => {
    const c = document.createElement('canvas')
    c.width = c.height = 1
    c.toBlob((b) => resolve(new File([b!], 'text-post.png', { type: 'image/png' })), 'image/png')
  })
}
