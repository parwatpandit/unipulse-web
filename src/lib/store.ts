import { useEffect, useState, useSyncExternalStore } from 'react'
import { getAllPosts, type Post, type User } from './api'

/* ---------- who is logged in ---------- */
const KEY = 'unipulseUser'
const read = (): User | null => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || 'null')
  } catch {
    return null
  }
}
let me: User | null = read()
const subs = new Set<() => void>()

export function setMe(u: User | null) {
  me = u
  try {
    if (u) localStorage.setItem(KEY, JSON.stringify(u))
    else localStorage.removeItem(KEY)
  } catch {
    /* private mode: ignore */
  }
  subs.forEach((f) => f())
}
export const getMe = () => me
export function useMe() {
  return useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => me,
  )
}

/* ---------- posts (kept in memory so going back is instant) ---------- */
let cache: Post[] | null = null
export const cachedPosts = () => cache
export const dropFromCache = (id: string) => {
  if (cache) cache = cache.filter((p) => p.id !== id)
}
export const patchCache = (id: string, patch: Partial<Post>) => {
  if (cache) cache = cache.map((p) => (p.id === id ? { ...p, ...patch } : p))
}

export function usePosts() {
  const [posts, setPosts] = useState<Post[] | null>(cache)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let live = true
    setError('')
    getAllPosts()
      .then((l) => {
        cache = l
        if (live) setPosts(l)
      })
      .catch((e: Error) => live && setError(e.message))
    return () => {
      live = false
    }
  }, [tick])

  return {
    posts,
    error,
    reload: () => {
      setPosts(null)
      setTick((t) => t + 1)
    },
    setPosts: (l: Post[]) => {
      cache = l
      setPosts(l)
    },
  }
}

/* ---------- tiny hash router ---------- */
const current = () => location.hash.replace(/^#/, '') || '/'
export function useRoute() {
  const path = useSyncExternalStore(
    (f) => (addEventListener('hashchange', f), () => removeEventListener('hashchange', f)),
    current,
  )
  return path
}
export const go = (to: string) => {
  location.hash = '#' + to
}
