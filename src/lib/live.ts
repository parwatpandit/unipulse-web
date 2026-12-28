import { useMemo } from 'react'
import { captionOf, type Post } from './api'
import { usePosts } from './store'

const JUNK = /^(image|img|photo|pic|picture|test|asdf)\s*\d*$/i

/* A few real posts from the real feed, in a random order (for the landing and login pages).
   Very short or "Image 99" style captions are skipped when there are better ones. */
export function useLivePosts(max = 8): Post[] {
  const { posts } = usePosts()
  return useMemo(() => {
    if (!posts) return []
    const all = posts.filter((p) => captionOf(p).trim())
    const nice = all.filter((p) => {
      const t = captionOf(p).trim()
      return t.length >= 8 && !JUNK.test(t)
    })
    const a = (nice.length >= 2 ? nice : all).slice()
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a.slice(0, max)
  }, [posts, max])
}
