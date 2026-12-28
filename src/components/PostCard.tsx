import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { captionOf, deletePost, imgUrl, updatePost, who, type Post } from '../lib/api'
import { ago, tintFor } from '../lib/format'
import { dropFromCache, getMe, go, patchCache } from '../lib/store'
import Avatar from './Avatar'
import { MoreIcon } from './Icons'
import Popover from './Popover'
import Translatable from './Translatable'

/* remembers each picture's size, so a card does not jump when it loads again */
const seen = new Map<string, { w: number; h: number } | 'none'>()

function useMedia(url: string) {
  const [info, setInfo] = useState<{ w: number; h: number } | 'none' | null>(url ? (seen.get(url) ?? null) : 'none')
  useEffect(() => {
    if (!url) return setInfo('none')
    const known = seen.get(url)
    if (known) return setInfo(known)
    let live = true
    const im = new Image()
    im.onload = () => {
      const v = im.naturalWidth <= 1 ? 'none' : { w: im.naturalWidth, h: im.naturalHeight }
      seen.set(url, v)
      if (live) setInfo(v)
    }
    im.onerror = () => {
      seen.set(url, 'none')
      if (live) setInfo('none')
    }
    im.src = url
    return () => {
      live = false
    }
  }, [url])
  return info
}

export default function PostCard({
  post,
  detail = false,
  onGone,
}: {
  post: Post
  detail?: boolean
  onGone?: (id: string) => void
}) {
  const me = getMe()
  const mine = !!me && post.userID === me.id
  const { name, subject } = who(post)
  const caption = captionOf(post)
  const url = imgUrl(post)
  const media = useMedia(url)
  const [tintA, tintB] = tintFor(post.id)

  const [menu, setMenu] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(caption)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [gone, setGone] = useState(false)

  async function save() {
    const t = draft.trim()
    if (!t) return setErr('The text cannot be empty.')
    setBusy(true)
    setErr('')
    try {
      await updatePost(post, t)
      post.caption = t
      post.fileName = t
      patchCache(post.id, { caption: t, fileName: t })
      setEditing(false)
    } catch (e) {
      setErr('Could not save (' + (e as Error).message + ')')
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    setBusy(true)
    setErr('')
    try {
      await deletePost(post.id)
      dropFromCache(post.id)
      setGone(true)
    } catch (e) {
      setErr('Could not delete (' + (e as Error).message + ')')
      setBusy(false)
    }
  }

  const ratio = media && media !== 'none' ? Math.min(1.91, Math.max(0.8, media.w / media.h)) : 0.8
  const open = () => !detail && go('/p/' + encodeURIComponent(post.id))

  return (
    <AnimatePresence onExitComplete={() => onGone?.(post.id)}>
      {!gone && (
        <motion.article
          layout="position"
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -8% 0px' }}
          exit={{ opacity: 0, scale: 0.97, height: 0, marginBottom: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 0.8, 0.2, 1] }}
          className="mb-10 sm:mb-12"
        >
          {/* top: picture, name, subject */}
          <header className="mb-3 flex items-center gap-3 px-1">
            <a
              href={post.userID ? '#/u/' + encodeURIComponent(post.userID) : undefined}
              className="group flex min-w-0 flex-1 items-center gap-3 rounded-2xl"
            >
              <Avatar name={name} />
              <div className="min-w-0 flex-1 leading-tight">
                <div className="truncate text-[15px] font-semibold tracking-normal text-ink group-hover:underline">{name}</div>
                <div className="truncate text-[13px] text-mute">
                  {subject || 'Student'}
                  {post._ts ? <span className="text-mute/70"> · {ago(post._ts)}</span> : null}
                </div>
              </div>
            </a>

            {mine && (
              <Popover
                open={menu}
                onClose={() => {
                  setMenu(false)
                  setConfirm(false)
                }}
                width={200}
                button={
                  <button
                    aria-label="Post options"
                    onClick={() => setMenu((m) => !m)}
                    className="grid size-9 place-items-center rounded-full text-mute transition-colors hover:bg-brand-soft hover:text-ink"
                  >
                    <MoreIcon />
                  </button>
                }
              >
                {!confirm ? (
                  <>
                    <button
                      role="menuitem"
                      onClick={() => {
                        setMenu(false)
                        setDraft(caption)
                        setEditing(true)
                      }}
                      className="w-full rounded-xl px-3 py-2.5 text-left text-sm text-ink hover:bg-brand-soft"
                    >
                      Edit text
                    </button>
                    <button
                      role="menuitem"
                      onClick={() => setConfirm(true)}
                      className="w-full rounded-xl px-3 py-2.5 text-left text-sm text-danger hover:bg-danger/10"
                    >
                      Delete post
                    </button>
                  </>
                ) : (
                  <div className="p-2">
                    <p className="px-1 pb-2 text-sm text-ink">Delete this post for good?</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setConfirm(false)}
                        className="h-9 flex-1 rounded-lg border border-line text-sm font-medium hover:bg-cream"
                      >
                        Keep
                      </button>
                      <button
                        disabled={busy}
                        onClick={() => {
                          setMenu(false)
                          setConfirm(false)
                          remove()
                        }}
                        className="h-9 flex-1 rounded-full bg-danger text-sm font-medium text-white disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </Popover>
            )}
          </header>

          {/* the picture */}
          {media !== 'none' ? (
            <motion.div
              onClick={open}
              whileHover={detail ? undefined : { scale: 1.006 }}
              transition={{ duration: 0.4 }}
              className={`relative w-full overflow-hidden rounded-xl bg-line/60 ${detail ? '' : 'cursor-pointer'}`}
              style={{ aspectRatio: String(ratio), maxHeight: '82vh' }}
            >
              {media === null ? (
                <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-line/40 to-line" />
              ) : (
                <motion.img
                  src={url}
                  alt={caption.slice(0, 120)}
                  draggable={false}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.7, ease: [0.22, 0.8, 0.2, 1] }}
                  className="absolute inset-0 size-full object-cover"
                />
              )}
              <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-black/5" />
            </motion.div>
          ) : null}

          {/* the words */}
          {media === 'none' ? (
            <div
              className="rounded-xl px-6 pb-4 pt-7 sm:px-8 sm:pt-9"
              style={{ background: `linear-gradient(150deg, ${tintA}, ${tintB})` }}
            >
              {editing ? (
                <Editor {...{ draft, setDraft, save, busy, err, cancel: () => setEditing(false) }} />
              ) : (
                <Translatable text={caption} tone="tile" textClass="text-[22px] sm:text-2xl leading-snug font-medium tracking-normal text-ink" />
              )}
            </div>
          ) : (
            <div className="px-1 pt-3.5">
              {editing ? (
                <Editor {...{ draft, setDraft, save, busy, err, cancel: () => setEditing(false) }} />
              ) : (
                <Translatable text={caption} />
              )}
            </div>
          )}
          {!editing && err && <p className="px-1 pt-2 text-sm text-danger">{err}</p>}
        </motion.article>
      )}
    </AnimatePresence>
  )
}

function Editor({
  draft,
  setDraft,
  save,
  cancel,
  busy,
  err,
}: {
  draft: string
  setDraft: (v: string) => void
  save: () => void
  cancel: () => void
  busy: boolean
  err: string
}) {
  return (
    <div onClick={(e) => e.stopPropagation()}>
      <textarea
        autoFocus
        value={draft}
        maxLength={200}
        onChange={(e) => setDraft(e.target.value)}
        rows={3}
        className="w-full resize-none rounded-2xl border border-ink/20 bg-paper p-3.5 text-[15.5px] leading-relaxed outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
      />
      <div className="mt-2 flex items-center gap-2">
        <button
          disabled={busy}
          onClick={save}
          className="h-9 rounded-lg bg-brand px-5 text-sm font-medium text-cream disabled:opacity-50"
        >
          {busy ? 'Saving…' : 'Save'}
        </button>
        <button onClick={cancel} className="h-9 rounded-lg border border-line px-4 text-sm font-medium hover:bg-paper">
          Cancel
        </button>
        <span className="ml-auto text-xs text-mute">{draft.length} / 200</span>
      </div>
      {err && <p className="pt-2 text-sm text-danger">{err}</p>}
    </div>
  )
}
