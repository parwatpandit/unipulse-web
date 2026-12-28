import { useState } from 'react'
import { captionOf, imgUrl, who, type Post } from '../lib/api'
import { tintFor } from '../lib/format'
import Avatar from './Avatar'

/* A small real post card (name, subject, photo or words). Used on the login page. */
export default function MiniPost({ post }: { post: Post }) {
  const { name, subject } = who(post)
  const url = imgUrl(post)
  const [ok, setOk] = useState(false)
  const [a, b] = tintFor(post.id)
  const text = captionOf(post)
  return (
    <div className="rounded-xl border border-white/10 bg-white/[.08] p-3 backdrop-blur-md">
      <div className="mb-2.5 flex items-center gap-2.5 px-0.5">
        <Avatar name={name} size={32} />
        <div className="min-w-0 leading-tight">
          <div className="truncate text-[13px] font-semibold text-white">{name}</div>
          <div className="truncate text-[11px] text-white/55">{subject || 'Student'}</div>
        </div>
      </div>
      {url && (
        <img
          src={url}
          alt=""
          loading="lazy"
          onLoad={(e) => setOk(e.currentTarget.naturalWidth > 1)}
          className={ok ? 'mb-2.5 aspect-[4/3] w-full rounded-2xl object-cover' : 'hidden'}
        />
      )}
      {ok ? (
        <p className="line-clamp-2 px-0.5 text-[12.5px] leading-snug text-white/80">{text}</p>
      ) : (
        <div className="rounded-2xl px-3.5 py-4" style={{ background: `linear-gradient(150deg, ${a}, ${b})` }}>
          <p className="line-clamp-4 text-[14px] font-medium leading-snug tracking-normal text-ink">{text}</p>
        </div>
      )}
    </div>
  )
}
