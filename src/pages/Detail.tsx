import { useEffect, useState } from 'react'
import { getPost, type Post } from '../lib/api'
import { BackIcon } from '../components/Icons'
import PostCard from '../components/PostCard'
import { cachedPosts, go } from '../lib/store'

export default function Detail({ id }: { id: string }) {
  const [post, setPost] = useState<Post | null | undefined>(cachedPosts()?.find((p) => p.id === id))
  const [error, setError] = useState('')

  useEffect(() => {
    let live = true
    getPost(id)
      .then((p) => live && setPost(p ?? post ?? null))
      .catch((e: Error) => live && (post ? null : setError(e.message)))
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  return (
    <>
      <button
        onClick={() => (history.length > 1 ? history.back() : go('/home'))}
        className="mb-6 inline-flex h-10 items-center gap-1.5 rounded-lg border border-line bg-paper pl-3 pr-4 text-sm font-medium transition-colors hover:bg-paper"
      >
        <BackIcon width={18} height={18} /> Back
      </button>

      {post === undefined && !error && <div className="aspect-[4/5] w-full animate-pulse rounded-xl bg-line/70" />}
      {error && <p className="text-danger">Could not load this post ({error}).</p>}
      {post === null && <p className="text-mute">This post was not found.</p>}
      {post && <PostCard post={post} detail onGone={() => go('/home')} />}
    </>
  )
}
