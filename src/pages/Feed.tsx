import { go, usePosts, getMe } from '../lib/store'
import PostCard from '../components/PostCard'

function greeting() {
  const h = new Date().getHours()
  return h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

function Skeleton() {
  return (
    <div className="mb-12 animate-pulse">
      <div className="mb-3 flex items-center gap-3 px-1">
        <div className="size-10 rounded-full bg-line" />
        <div className="space-y-2">
          <div className="h-3.5 w-28 rounded-full bg-line" />
          <div className="h-3 w-20 rounded-full bg-line/70" />
        </div>
      </div>
      <div className="aspect-[4/5] w-full rounded-xl bg-line/70" />
      <div className="mt-4 h-3.5 w-3/4 rounded-full bg-line" />
    </div>
  )
}

export default function Feed() {
  const me = getMe()
  const { posts, error, reload, setPosts } = usePosts()
  const first = (me?.name || '').split(' ')[0]

  return (
    <>
      <div className="mb-8 px-1 md:mb-10">
        <h1 className="text-[34px] font-semibold leading-[1.05] tracking-normal sm:text-[44px]">
          {greeting()}
          {first ? `, ${first}` : ''}.
        </h1>
        <p className="mt-2 text-[16px] text-mute">Here is what your campus shared.</p>
      </div>

      {error && !posts && (
        <div className="rounded-xl border border-line bg-paper p-7 text-center">
          <p className="font-medium">We could not load the posts.</p>
          <p className="mt-1 text-sm text-mute">Check your internet ({error}).</p>
          <button onClick={reload} className="mt-5 h-11 rounded-lg bg-brand px-6 text-sm font-medium text-cream">
            Try again
          </button>
        </div>
      )}

      {!error && !posts && (
        <>
          <Skeleton />
          <Skeleton />
        </>
      )}

      {posts && posts.length === 0 && (
        <div className="rounded-xl border border-dashed border-line p-10 text-center">
          <p className="text-lg font-medium tracking-normal">Nothing here yet.</p>
          <p className="mt-1 text-sm text-mute">Be the first to share something.</p>
          <button onClick={() => go('/post')} className="mt-5 h-11 rounded-lg bg-brand px-6 text-sm font-medium text-cream">
            Create a post
          </button>
        </div>
      )}

      {posts?.map((p) => (
        <PostCard key={p.id} post={p} onGone={(id) => setPosts(posts.filter((x) => x.id !== id))} />
      ))}

      {posts && posts.length > 0 && <p className="pb-4 pt-2 text-center text-sm text-mute">You are all caught up.</p>}
    </>
  )
}
