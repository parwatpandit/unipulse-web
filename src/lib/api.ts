/* Everything that talks to your Logic Apps lives in this one file. */

export interface Config {
  api: Record<string, string | undefined>
  blob: string
}
declare global {
  interface Window {
    UNIPULSE_CONFIG?: Config
  }
}

const cfg = (): Config => window.UNIPULSE_CONFIG ?? { api: {}, blob: '' }
export const endpoint = (name: string) => cfg().api[name]

export interface User {
  id: string
  userID: string
  name: string
  mail: string
  sex: string
  subject: string
  year: string
  github?: string
}

export interface Post {
  id: string
  caption?: string
  fileName?: string
  filePath?: string
  userID?: string
  userName?: string
  _ts?: number
  [key: string]: unknown
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status = 0) {
    super(message)
    this.status = status
  }
}

async function call(url: string | undefined, init?: RequestInit) {
  if (!url) throw new ApiError('missing link in config.js')
  let res: Response
  try {
    res = await fetch(url, init)
  } catch {
    throw new ApiError('network', 0)
  }
  if (!res.ok) throw new ApiError(String(res.status), res.status)
  return res
}

const withId = (url: string | undefined, id: string) =>
  url?.replace(/%7Bid%7D|\{id\}/i, encodeURIComponent(id))

/* ---------- posts ---------- */

function toList(d: unknown): Post[] {
  const o = d as Record<string, unknown> | null
  if (Array.isArray(d)) return d as Post[]
  for (const k of ['value', 'Documents', 'documents']) {
    if (o && Array.isArray(o[k])) return o[k] as Post[]
  }
  return []
}

export const imgUrl = (p: Post) => {
  const path = p.filePath ?? ''
  if (!path) return ''
  if (/^https?:/i.test(path)) return path
  return cfg().blob + (path.startsWith('/') ? '' : '/') + path
}

export const captionOf = (p: Post) => p.caption || p.fileName || ''

/* userName is saved as "Name|Subject|Year|Sex|github-name" (older posts only have the first two) */
export function who(p: Post) {
  const parts = String(p.userName ?? 'Unknown').split('|')
  const gh = (parts[4] ?? '').trim()
  return {
    name: parts[0].trim() || 'Unknown',
    subject: (parts[1] ?? '').trim(),
    year: (parts[2] ?? '').trim(),
    sex: (parts[3] ?? '').trim(),
    github: gh ? 'https://github.com/' + gh : '',
  }
}

export async function getAllPosts(): Promise<Post[]> {
  const res = await call(endpoint('all'))
  const list = toList(await res.json()).filter((p) => p && p.id)
  return list.sort((a, b) => (b._ts ?? 0) - (a._ts ?? 0))
}

export async function getPost(id: string): Promise<Post | null> {
  const res = await call(withId(endpoint('one'), id), { method: 'GET' })
  const d = await res.json()
  const p = Array.isArray(d) ? d[0] : (toList(d)[0] ?? d)
  return p && p.id ? (p as Post) : null
}

export async function createPost(user: User, caption: string, file: File) {
  const fd = new FormData()
  fd.append('FileName', caption)
  fd.append('caption', caption)
  fd.append('userID', user.id)
  const clean = (s?: string) => (s || '').replace(/\|/g, ' ').trim()
  const gh = (user.github || '').replace(/^https?:\/\/github\.com\//i, '')
  fd.append('userName', [clean(user.name), clean(user.subject), clean(user.year), clean(user.sex), gh].join('|'))
  fd.append('File', file)
  await call(endpoint('create'), { method: 'POST', body: fd })
}

export async function updatePost(p: Post, caption: string) {
  const body: Record<string, unknown> = {}
  for (const k in p) if (!k.startsWith('_')) body[k] = p[k]
  body.caption = caption
  body.fileName = caption
  await call(withId(endpoint('update'), p.id), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export async function deletePost(id: string) {
  await call(withId(endpoint('remove'), id), { method: 'DELETE' })
}

/* the "kind check" function. If it is missing or fails, we let the post through. */
export async function checkCaption(text: string): Promise<{ ok: boolean; message: string }> {
  const url = endpoint('check')
  if (!url) return { ok: true, message: '' }
  try {
    const r = await fetch(url + (url.includes('?') ? '&' : '?') + 'caption=' + encodeURIComponent(text))
    if (!r.ok) return { ok: true, message: '' }
    const j = await r.json()
    const bad = j.ok === false || j.kind === false || j.allowed === false || j.safe === false
    return { ok: !bad, message: String(j.message ?? j.reason ?? '') }
  } catch {
    return { ok: true, message: '' }
  }
}

/* ---------- accounts ---------- */

export async function sha256(str: string): Promise<string> {
  const data = new TextEncoder().encode(str)
  if (globalThis.crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data)
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
  }
  throw new ApiError('This browser cannot hash passwords. Use https or localhost.')
}
export const hashPw = (email: string, pw: string) => sha256(email + ':' + pw)

/* Turns "name", "github.com/name" or a full link into https://github.com/name. Empty if it does not look right. */
export function normalizeGithub(raw: string): string {
  let s = (raw || '').trim()
  if (!s) return ''
  s = s.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/^github\.com\//i, '').replace(/[/?#].*$/, '')
  return /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(s) ? 'https://github.com/' + s : ''
}
const ghKey = (mail: string) => 'unipulse.github.' + mail.toLowerCase()
export function saveGithub(mail: string, url: string) {
  try {
    if (url) localStorage.setItem(ghKey(mail), url)
    else localStorage.removeItem(ghKey(mail))
  } catch {
    /* ignore */
  }
}
const localGithub = (mail: string) => {
  try {
    return localStorage.getItem(ghKey(mail)) || ''
  } catch {
    return ''
  }
}

export async function registerUser(input: {
  name: string
  email: string
  password: string
  sex: string
  subject: string
  year: string
  github?: string
}): Promise<User> {
  const mail = input.email.trim().toLowerCase()
  const github = normalizeGithub(input.github || '')
  saveGithub(mail, github)
  const doc = {
    id: mail,
    userID: mail,
    name: input.name.trim(),
    mail,
    sex: input.sex,
    subject: input.subject.trim(),
    year: input.year.trim(),
    github,
    passwordHash: await hashPw(mail, input.password),
  }
  const fd = new FormData()
  fd.append('doc', JSON.stringify(doc))
  await call(endpoint('register'), { method: 'POST', body: fd })
  const { passwordHash: _omit, ...user } = doc
  void _omit
  return user
}

export async function loginUser(email: string, password: string): Promise<User> {
  const mail = email.trim().toLowerCase()
  const fd = new FormData()
  fd.append('email', mail)
  fd.append('hash', await hashPw(mail, password))
  const res = await call(endpoint('login'), { method: 'POST', body: fd })
  const u = await res.json()
  return {
    id: u.id || mail,
    userID: u.id || mail,
    name: u.name || '',
    mail: u.mail || mail,
    sex: u.sex || '',
    subject: u.subject || '',
    year: u.year || '',
    github: u.github || localGithub(mail),
  }
}
