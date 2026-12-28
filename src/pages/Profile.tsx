import { motion } from 'motion/react'
import Avatar from '../components/Avatar'
import { BackIcon, LogoutIcon } from '../components/Icons'
import { captionOf, imgUrl, normalizeGithub, saveGithub, who, type Post } from '../lib/api'
import { ago, tintFor } from '../lib/format'
import { getMe, go, setMe, usePosts } from '../lib/store'
import { useEffect, useState, type ReactNode } from 'react'

/* one small square in the grid: the photo, or the words if there is no photo */
function Tile({ p, i }: { p: Post; i: number }) {
  const url = imgUrl(p)
  const [ok, setOk] = useState<boolean | null>(url ? null : false)
  useEffect(() => {
    if (!url) return
    const im = new Image()
    im.onload = () => setOk(im.naturalWidth > 1)
    im.onerror = () => setOk(false)
    im.src = url
  }, [url])
  const [a, b] = tintFor(p.id)
  return (
    <motion.a
      href={'#/p/' + encodeURIComponent(p.id)}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: Math.min(i, 12) * 0.04, duration: 0.45 }}
      whileHover={{ scale: 1.025 }}
      className="relative block aspect-square overflow-hidden rounded-2xl bg-line/60"
      aria-label={captionOf(p)}
    >
      {ok ? (
        <img src={url} alt="" loading="lazy" className="size-full object-cover" />
      ) : (
        <div className="grid size-full place-items-center p-3 text-center" style={{ background: `linear-gradient(150deg, ${a}, ${b})` }}>
          <span className="line-clamp-5 text-[13px] font-medium leading-snug tracking-normal">{ok === null ? '' : captionOf(p)}</span>
        </div>
      )}
    </motion.a>
  )
}

/* "My Profile": Name, Mail, Sex, Subject, Year started and an optional GitHub link */
function Details() {
  const me = getMe()!
  const [editing, setEditing] = useState(false)
  const [val, setVal] = useState(me.github || '')
  const [err, setErr] = useState('')
  const rows: [string, string | undefined][] = [
    ['Name', me.name],
    ['Mail', me.mail],
    ['Sex', me.sex],
    ['Subject', me.subject],
    ['Year started', me.year],
  ]
  function save() {
    const url = normalizeGithub(val)
    if (val.trim() && !url) return setErr('Use a GitHub name or link, like github.com/your-name')
    saveGithub(me.mail, url)
    setMe({ ...me, github: url })
    setEditing(false)
    setErr('')
  }
  return (
    <dl className="mt-6 divide-y divide-line/80 overflow-hidden rounded-2xl bg-cream text-[15px]">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-center justify-between gap-4 px-4 py-3.5">
          <dt className="text-mute">{k}</dt>
          <dd className="min-w-0 truncate text-right font-medium">{v || '–'}</dd>
        </div>
      ))}
      <div className="px-4 py-3.5">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-mute">GitHub <span className="text-xs text-mute/70">(optional)</span></dt>
          {!editing && (
            <dd className="flex min-w-0 items-center gap-3">
              {me.github ? (
                <a href={me.github} target="_blank" rel="noreferrer" className="truncate font-medium text-[#3c493f] hover:underline">
                  {me.github.replace('https://', '')}
                </a>
              ) : (
                <span className="text-mute">Not added</span>
              )}
              <button
                onClick={() => {
                  setVal(me.github || '')
                  setEditing(true)
                }}
                className="shrink-0 rounded-full border border-line bg-paper px-3 py-1 text-xs font-medium hover:bg-paper"
              >
                {me.github ? 'Edit' : 'Add link'}
              </button>
            </dd>
          )}
        </div>
        {editing && (
          <div className="mt-3">
            <input
              autoFocus
              value={val}
              onChange={(e) => setVal(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && save()}
              placeholder="github.com/your-name"
              autoCapitalize="none"
              className="h-11 w-full rounded-xl border border-ink/15 bg-paper px-3.5 text-[15px] outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
            />
            {err && <p className="mt-2 text-sm text-danger">{err}</p>}
            <div className="mt-2.5 flex gap-2">
              <button onClick={save} className="h-9 rounded-lg bg-brand px-5 text-sm font-medium text-cream">
                Save
              </button>
              <button
                onClick={() => {
                  setEditing(false)
                  setErr('')
                }}
                className="h-9 rounded-lg border border-line px-4 text-sm font-medium hover:bg-paper"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </dl>
  )
}

/* Someone else's profile: everything we know about them */
function Person({ mine, uid }: { mine?: Post[]; uid?: string }) {
  const me = getMe()
  if (!mine) return <div className="h-72 animate-pulse rounded-xl bg-line/60" />
  const info = mine.map(who)
  const base = info[0]
  const pick = (k: 'year' | 'sex' | 'github') => info.find((x) => x[k])?.[k] || ''
  const name = base?.name ?? 'Student'
  const subject = base?.subject || 'Student'
  const year = pick('year')
  const sex = pick('sex')
  const github = pick('github')
  const mail = uid && uid.includes('@') ? uid : ''
  const newest = mine[0]?._ts
  const oldest = mine[mine.length - 1]?._ts
  const since = oldest ? new Date(oldest * 1000).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : ''
  const [ta, tb] = tintFor(name)
  const first = name.split(' ')[0]
  const about = `${first} studies ${subject}${year ? `, started in ${year}` : ''}. ${mine.length} ${mine.length === 1 ? 'post' : 'posts'} on UniPulse${since ? ` since ${since}` : ''}.`
  const Muted = () => <span className="font-normal text-mute/70">Not shared yet</span>
  const rows: [string, ReactNode][] = [
    ['Studies', subject],
    ['Year started', year || <Muted />],
    ['Sex', sex || <Muted />],
    ['Mail', me ? mail || <Muted /> : <a href="#/login" className="font-medium text-[#3c493f] hover:underline">Log in to see</a>],
    [
      'GitHub',
      github ? (
        <a href={github} target="_blank" rel="noreferrer" className="text-[#3c493f] hover:underline">
          {github.replace('https://', '')}
        </a>
      ) : (
        <Muted />
      ),
    ],
    ['Last active', newest ? ago(newest) + (ago(newest) === 'now' ? '' : ' ago') : <Muted />],
  ]
  return (
    <section className="overflow-hidden rounded-xl border border-line bg-paper">
      <div className="h-28 sm:h-32" style={{ background: `linear-gradient(135deg, ${ta}, ${tb})` }} />
      <div className="px-6 pb-7 sm:px-8">
        <div className="-mt-12 flex items-end justify-between gap-4">
          <span className="rounded-full ring-4 ring-paper">
            <Avatar name={name} size={96} />
          </span>
          <a href="#/messages" className="mb-1 inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-cream px-4 text-sm font-medium transition-colors hover:bg-paper">
            Message <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-[#3c493f]">Soon</span>
          </a>
        </div>
        <h1 className="mt-4 text-[30px] font-semibold leading-tight tracking-normal sm:text-[36px]">{name}</h1>
        <p className="text-[15px] text-mute">{subject}</p>
        <p className="mt-4 max-w-[48ch] text-[15.5px] leading-relaxed text-ink/80">{about}</p>

        <div className="mt-6 grid grid-cols-3 gap-3 text-center">
          {[
            ['Posts', String(mine.length)],
            ['Since', since ? since.split(' ')[0].slice(0, 3) + ' ' + since.split(' ')[1] : '–'],
            ['Active', newest ? ago(newest) : '–'],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-cream px-2 py-3.5">
              <div className="text-lg font-semibold tracking-normal">{v}</div>
              <div className="text-xs text-mute">{k}</div>
            </div>
          ))}
        </div>

        <dl className="mt-6 divide-y divide-line/80 overflow-hidden rounded-2xl bg-cream text-[15px]">
          {rows.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-4 px-4 py-3.5">
              <dt className="text-mute">{k}</dt>
              <dd className="min-w-0 truncate text-right font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export default function Profile({ uid }: { uid?: string }) {
  const me = getMe()
  const own = !!me && (!uid || uid === me.id)
  const { posts, error, reload } = usePosts()
  const mine = posts?.filter((p) => p.userID === (own ? me?.id : uid))
  const other = !own && mine && mine[0] ? who(mine[0]) : null
  const shownName = own ? me?.name : (other?.name ?? 'Student')
  const subject = own ? me?.subject : other?.subject

  return (
    <>
      {!own && (
        <button
          onClick={() => (history.length > 1 ? history.back() : go('/home'))}
          className="mb-6 inline-flex h-10 items-center gap-1.5 rounded-lg border border-line bg-paper pl-3 pr-4 text-sm font-medium transition-colors hover:bg-paper"
        >
          <BackIcon width={18} height={18} /> Back
        </button>
      )}
      {!own && <Person mine={mine} uid={uid} />}
      <section hidden={!own} className="rounded-xl border border-line bg-paper p-6 sm:p-8">
        <div className="flex items-center gap-5">
          <Avatar name={shownName || '?'} size={84} />
          <div className="min-w-0">
            <h1 className="truncate text-[28px] font-semibold leading-tight tracking-normal sm:text-[34px]">{shownName}</h1>
            <p className="truncate text-[15px] text-mute">
              {subject || 'Student'}
              {own && me?.year ? ` · Started ${me.year}` : ''}
            </p>
          </div>
        </div>
        <div className="mt-6 inline-block rounded-2xl bg-cream px-5 py-3">
          <div className="text-xs text-mute">Posts</div>
          <div className="mt-0.5 text-xl font-semibold tracking-normal">{mine ? mine.length : '–'}</div>
        </div>
        {own && <Details />}
        {own && (
          <button
            onClick={() => {
              setMe(null)
              go('/')
            }}
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg border border-line px-5 text-sm font-medium transition-colors hover:bg-cream"
          >
            <LogoutIcon width={18} height={18} /> Log out
          </button>
        )}
      </section>

      {own && (
        <a href="#/messages" className="mt-4 flex items-center gap-4 rounded-xl border border-dashed border-brand/40 bg-brand-soft/60 p-5 transition-colors hover:bg-brand-soft">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-cream">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z" /></svg>
          </span>
          <span className="min-w-0">
            <span className="block text-[15px] font-semibold text-[#3c493f]">Coming soon: Messages &amp; Connect</span>
            <span className="block text-sm text-mute">Talk to people from your campus directly. See what is coming.</span>
          </span>
        </a>
      )}

      <h2 className="mb-4 mt-10 px-1 text-sm font-semibold uppercase tracking-[0.08em] text-mute">{own ? 'Your posts' : 'Posts'}</h2>

      {error && !posts && (
        <p className="text-sm text-danger">
          Could not load posts ({error}).{' '}
          <button className="font-medium underline" onClick={reload}>
            Try again
          </button>
        </p>
      )}
      {!posts && !error && (
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-square animate-pulse rounded-2xl bg-line/70" />
          ))}
        </div>
      )}
      {mine && mine.length === 0 && (
        <div className="rounded-xl border border-dashed border-line p-10 text-center">
          <p className="font-medium">{own ? 'You have no posts yet.' : 'No posts yet.'}</p>
          {own && (
            <button onClick={() => go('/post')} className="mt-4 h-11 rounded-lg bg-brand px-6 text-sm font-medium text-cream">
              Share your first one
            </button>
          )}
        </div>
      )}
      {mine && mine.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {mine.map((p, i) => (
            <Tile key={p.id} p={p} i={i} />
          ))}
        </div>
      )}
    </>
  )
}
