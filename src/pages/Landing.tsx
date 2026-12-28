import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import Avatar from '../components/Avatar'
import ChatPreview from '../components/ChatPreview'
import { CheckIcon, ChevronIcon, TranslateIcon } from '../components/Icons'
import { captionOf, imgUrl, who, type Post } from '../lib/api'
import { ago, initials, tintFor } from '../lib/format'
import { useLivePosts } from '../lib/live'
import { usePosts } from '../lib/store'
import { LANGS, translateText } from '../lib/translate'

const EASE = [0.22, 0.8, 0.2, 1] as const

/* ---------- small helpers ---------- */

function Logo({ light = false }: { light?: boolean }) {
  return (
    <a href="#/" className={`inline-flex items-baseline text-[22px] font-semibold tracking-normal ${light ? 'text-white' : 'text-ink'}`}>
      UniPulse
      <span className={`ml-[3px] inline-block size-[7px] rounded-full ${light ? 'bg-[#7e8d85]' : 'bg-brand'}`} />
    </a>
  )
}

function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.8, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

function Words({ text, k, rtl = false, big = false }: { text: string; k: string; rtl?: boolean; big?: boolean }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.p
        key={k}
        dir={rtl ? 'rtl' : 'ltr'}
        initial="hidden"
        animate="show"
        exit="out"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.035 } }, out: { transition: { staggerChildren: 0.012 } } }}
        className={big ? 'text-[22px] font-medium leading-snug tracking-normal text-ink' : 'text-[15.5px] leading-relaxed text-ink'}
      >
        {text.split(/(\s+)/).map((w, i) =>
          /^\s+$/.test(w) ? (
            w
          ) : (
            <motion.span
              key={i}
              style={{ display: 'inline-block' }}
              variants={{
                hidden: { opacity: 0, y: 9, filter: 'blur(7px)' },
                show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: EASE } },
                out: { opacity: 0, y: -7, filter: 'blur(5px)', transition: { duration: 0.22 } },
              }}
            >
              {w}
            </motion.span>
          ),
        )}
      </motion.p>
    </AnimatePresence>
  )
}

/* ---------- the self-playing demo post ---------- */

const DEMO = [
  { k: 'en', label: 'Translate', text: "Golden hour from the Students' Union roof. Come say hi after the exam!" },
  { k: 'ne', label: 'नेपाली', text: 'विद्यार्थी संघको छतबाट सुनौलो साँझ। परीक्षा पछि भेट्न आउनुहोस्!' },
  { k: 'hi', label: 'हिन्दी', text: 'छात्र संघ की छत से सुनहरी शाम। परीक्षा के बाद मिलने आइए!' },
  { k: 'es', label: 'Español', text: 'Hora dorada desde el tejado del sindicato. ¡Ven a saludar después del examen!' },
]

function Sunset() {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#66766d" />
          <stop offset=".6" stopColor="#b3bfb8" />
          <stop offset="1" stopColor="#efb98f" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#sky)" />
      <circle cx="270" cy="190" r="52" fill="#ffffff" />
      {[
        [0, 170, 50], [46, 130, 56], [96, 180, 44], [136, 150, 60], [192, 190, 46], [234, 160, 52], [282, 196, 40], [320, 140, 58], [374, 176, 40],
      ].map(([x, y, w], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={300 - y} fill="#3c493f" />
          {[0, 1, 2, 3].map((r) => (
            <rect key={r} x={x + 8 + (r % 2) * 18} y={y + 14 + r * 22} width="6" height="8" fill="#ffffff" opacity=".85" />
          ))}
        </g>
      ))}
    </svg>
  )
}

function DemoPost() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % DEMO.length), 3600)
    return () => clearInterval(t)
  }, [])
  const d = DEMO[i]
  return (
    <div className="w-full rounded-xl border border-line bg-paper p-4 text-left shadow-sm sm:p-5">
      <div className="mb-3 flex items-center gap-3 px-1">
        <Avatar name="Aisha K." />
        <div className="leading-tight">
          <div className="text-[15px] font-semibold">Aisha K.</div>
          <div className="text-[13px] text-mute">Computer Science · 2h</div>
        </div>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
        <Sunset />
      </div>
      <div className="min-h-[84px] px-1 pt-3.5">
        <Words text={d.text} k={d.k} />
      </div>
      <div className="flex items-center justify-between border-t border-line/70 px-1 pt-3">
        <span className="text-[12.5px] text-mute">{i === 0 ? 'Original text' : 'Translated · Show original'}</span>
        <span className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[13px] font-medium text-[#3c493f]">
          <TranslateIcon />
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={d.k} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.2 }}>
              {d.label}
            </motion.span>
          </AnimatePresence>
          <ChevronIcon />
        </span>
      </div>
    </div>
  )
}

/* ---------- a REAL post from the real feed, translated live ---------- */

const TOUR = ['ne', 'hi', 'es', 'fr', 'bn']
const SHOW_MS = 9500

type Item = { post: Post; photo: string }

function LivePost() {
  const posts = useLivePosts(8)
  const [items, setItems] = useState<Item[] | null>(null)
  const [giveUp, setGiveUp] = useState(false)
  const [i, setI] = useState(0)
  const [view, setView] = useState<{ code: string; label: string; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  /* 1. load every picture first, so nothing pops in later */
  useEffect(() => {
    if (!posts.length) return
    let live = true
    Promise.all(
      posts.map(
        (post) =>
          new Promise<Item>((res) => {
            const url = imgUrl(post)
            if (!url) return res({ post, photo: '' })
            const im = new Image()
            im.onload = () => res({ post, photo: im.naturalWidth > 1 ? url : '' })
            im.onerror = () => res({ post, photo: '' })
            im.src = url
          }),
      ),
    ).then((all) => {
      if (!live) return
      const withPhoto = all.filter((x) => x.photo)
      setItems(withPhoto.length >= 2 ? withPhoto : all)
    })
    return () => {
      live = false
    }
  }, [posts])

  useEffect(() => {
    const t = setTimeout(() => setGiveUp(true), 4500)
    return () => clearTimeout(t)
  }, [])

  const cur = items && items.length ? items[i % items.length] : null

  /* 2. every cycle: show the original, then translate it, then move on */
  useEffect(() => {
    if (!cur) return
    setView(null)
    let live = true
    const lang = LANGS.find((l) => l.code === TOUR[i % TOUR.length])!
    const t1 = setTimeout(async () => {
      setBusy(true)
      try {
        const out = await translateText(captionOf(cur.post).slice(0, 160), lang.code)
        if (live && out) setView({ code: lang.code, label: lang.native, text: out })
      } catch {
        /* if translating fails we just keep the original */
      } finally {
        if (live) setBusy(false)
      }
    }, 2400)
    const t2 = setTimeout(() => live && setI((n) => n + 1), SHOW_MS)
    return () => {
      live = false
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [i, cur?.post.id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!cur) {
    if (giveUp && (!posts.length || !items)) return <DemoPost />
    return (
      <div className="w-full animate-pulse rounded-xl border border-line bg-paper p-5">
        <div className="mb-4 flex items-center gap-3">
          <div className="size-10 rounded-full bg-line" />
          <div className="space-y-2">
            <div className="h-3.5 w-28 rounded-full bg-line" />
            <div className="h-3 w-20 rounded-full bg-line/70" />
          </div>
        </div>
        <div className="aspect-[4/3] rounded-xl bg-line/70" />
        <div className="mt-4 h-3.5 w-3/4 rounded-full bg-line" />
        <div className="mt-6 h-8 w-full rounded-full bg-line/50" />
      </div>
    )
  }

  const { post, photo } = cur
  const { name, subject } = who(post)
  const original = captionOf(post).slice(0, 160)
  const shownText = view?.text ?? original
  const code = view?.code ?? 'orig'
  const rtl = view?.code === 'ar' || view?.code === 'ur'
  const [ta, tb] = tintFor(post.id)

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-line bg-paper p-4 text-left shadow-sm sm:p-5">
      {/* a thin line that shows how long until the next post */}
      <motion.span
        key={'bar' + i}
        aria-hidden
        className="absolute inset-x-0 top-0 h-[3px] origin-left bg-gradient-to-r from-brand to-[#3c493f]"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: SHOW_MS / 1000, ease: 'linear' }}
      />

      {/* who */}
      <div className="relative mb-3 h-[44px] px-1">
        <AnimatePresence initial={false}>
          <motion.a
            key={post.id}
            href={post.userID ? '#/u/' + encodeURIComponent(post.userID) : '#/home'}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="absolute inset-0 flex items-center gap-3"
          >
            <Avatar name={name} />
            <div className="min-w-0 leading-tight">
              <div className="truncate text-[15px] font-semibold">{name}</div>
              <div className="truncate text-[13px] text-mute">
                {subject || 'Student'}
                {post._ts ? <span className="text-mute/70"> · {ago(post._ts)}</span> : null}
              </div>
            </div>
            <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-semibold text-[#3c493f]">
              <span className="size-1.5 animate-pulse rounded-full bg-brand" /> Live from campus
            </span>
          </motion.a>
        </AnimatePresence>
      </div>

      {/* the picture (or the words, if there is no picture) */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-line/50">
        <AnimatePresence initial={false}>
          <motion.div
            key={post.id}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: EASE }}
          >
            {photo ? (
              <motion.img
                src={photo}
                alt=""
                className="size-full object-cover"
                animate={{ scale: [1, 1.06] }}
                transition={{ duration: SHOW_MS / 1000 + 1, ease: 'linear' }}
              />
            ) : (
              <div className="grid size-full place-items-center px-7" style={{ background: `linear-gradient(150deg, ${ta}, ${tb})` }}>
                <Words text={shownText} k={code} rtl={rtl} big />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* the words under a picture */}
      {photo && (
        <div className="min-h-[84px] px-1 pt-3.5">
          <Words text={shownText} k={code} rtl={rtl} />
        </div>
      )}

      {/* translate bar */}
      <div className="mt-3 flex items-center justify-between border-t border-line/70 px-1 pt-3">
        <span className="text-[12.5px] text-mute">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={view ? 't' : busy ? 'b' : 'o'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="inline-block">
              {view ? 'Translated · Show original' : busy ? 'Translating…' : 'Original text'}
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[13px] font-medium text-[#3c493f]">
          {busy ? <span className="size-3.5 animate-spin rounded-full border-2 border-brand/25 border-t-brand" /> : <TranslateIcon />}
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={view?.code ?? 'o'} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.22 }}>
              {view ? view.label : 'Translate'}
            </motion.span>
          </AnimatePresence>
          <ChevronIcon />
        </span>
      </div>
    </div>
  )
}

/* ---------- feature cards (dark carousel) ---------- */

function CardFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex h-full flex-col rounded-xl border border-line bg-paper p-6 text-center sm:p-8">
      <h3 className="text-[19px] font-semibold tracking-normal text-ink">{title}</h3>
      <div className="mt-6 grid flex-1 place-items-center">{children}</div>
    </div>
  )
}

function FeedRow({ post, i }: { post: Post; i: number }) {
  const { name, subject } = who(post)
  const url = imgUrl(post)
  const [ok, setOk] = useState(false)
  const [a, b] = tintFor(post.id)
  return (
    <motion.a
      href={post.userID ? '#/u/' + encodeURIComponent(post.userID) : '#/home'}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: i * 0.12, duration: 0.6, ease: EASE }}
      className="flex items-center gap-3 rounded-2xl bg-cream p-2.5 pr-4 transition-colors hover:bg-[#e3ebe7]"
    >
      <span className="relative size-14 shrink-0 overflow-hidden rounded-xl" style={{ background: `linear-gradient(150deg, ${a}, ${b})` }}>
        {url && <img src={url} alt="" loading="lazy" onLoad={(e) => setOk(e.currentTarget.naturalWidth > 1)} className={ok ? 'size-full object-cover' : 'hidden'} />}
        {!ok && <span className="grid size-full place-items-center text-sm font-semibold text-ink/70">{initials(name)}</span>}
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-sm font-semibold text-ink">{name}</span>
        <span className="block truncate text-xs text-mute">{subject || 'Student'}</span>
        <span className="mt-1 block truncate text-[13px] text-ink">{captionOf(post)}</span>
      </span>
    </motion.a>
  )
}

function FeedVisual() {
  const real = useLivePosts(3)
  const rows: Post[] =
    real.length >= 2
      ? real
      : ([
          { id: 'd1', caption: 'Golden hour from the Students’ Union roof', userName: 'Aisha K.|Computer Science' },
          { id: 'd2', caption: 'Empty hall, five minutes before the exam', userName: 'Marta B.|Law' },
          { id: 'd3', caption: 'Poster crit tomorrow. Wish me luck!', userName: 'Dev P.|Design' },
        ] as Post[])
  return (
    <div className="w-full max-w-[300px] space-y-2.5 text-left">
      {rows.map((p, i) => (
        <FeedRow key={p.id} post={p} i={i} />
      ))}
      <p className="pt-1.5 text-center text-xs text-mute">Real posts, newest first. No algorithm.</p>
    </div>
  )
}

function LangVisual() {
  const show = ['Nepali', 'Hindi', 'Bengali', 'Español', 'Français', 'العربية', '日本語', 'Deutsch']
  const natives = LANGS.reduce<Record<string, string>>((a, l) => ((a[l.name] = l.native), a), {})
  return (
    <div className="flex max-w-[270px] flex-wrap justify-center gap-2">
      {show.map((s, i) => (
        <motion.span
          key={s}
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
          transition={{ delay: i * 0.06, duration: 0.5 }}
          className={`rounded-full px-3.5 py-2 text-sm font-medium ${i === 0 ? 'bg-[#b3bfb8] text-[#3c493f]' : 'border border-line bg-cream text-ink'}`}
        >
          {natives[s] ?? s}
        </motion.span>
      ))}
    </div>
  )
}

function KindVisual() {
  const real = useLivePosts(1)[0]
  return (
    <div className="w-full max-w-[260px] text-left">
      <div className="rounded-2xl bg-cream p-4 text-sm text-ink">{real ? captionOf(real).slice(0, 90) : 'Great talk today, thank you all!'}</div>
      <motion.div initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.4, duration: 0.6 }} className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#3c493f]/20 px-3 py-1.5 text-sm font-medium text-[#7e8d85]">
        <CheckIcon /> Kind check passed
      </motion.div>
      <p className="mt-4 text-xs text-mute">Every post is checked before it is shared.</p>
    </div>
  )
}

type Slide =
  | { key: string; kind: 'post'; post: Post; n: number; head: string; sub: string }
  | { key: string; kind: 'card'; title: string; node: ReactNode; head: string; sub: string }

const JUNK = /^(image|img|photo|pic|picture|test|asdf)\s*\d*$/i

/* the newest real posts, newest first */
function useLatest(max: number): Post[] {
  const { posts } = usePosts()
  return useMemo(() => {
    if (!posts) return []
    const all = posts.filter((x) => captionOf(x).trim()).slice().sort((a, b) => (b._ts ?? 0) - (a._ts ?? 0))
    const nice = all.filter((x) => !JUNK.test(captionOf(x).trim()))
    return (nice.length >= 3 ? nice : all).slice(0, max)
  }, [posts, max])
}

function PostSlide({ post, active, n }: { post: Post; active: boolean; n: number }) {
  const { name, subject } = who(post)
  const url = imgUrl(post)
  const [ok, setOk] = useState(false)
  const [view, setView] = useState<{ code: string; label: string; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const original = captionOf(post).slice(0, 140)
  const [ta, tb] = tintFor(post.id)

  /* when this card is in the middle, translate its words after a moment */
  useEffect(() => {
    setView(null)
    if (!active) return
    let live = true
    const lang = LANGS.find((l) => l.code === TOUR[n % TOUR.length])!
    const t = setTimeout(async () => {
      setBusy(true)
      try {
        const out = await translateText(original, lang.code)
        if (live && out) setView({ code: lang.code, label: lang.native, text: out })
      } catch {
        /* keep the original */
      } finally {
        if (live) setBusy(false)
      }
    }, 1800)
    return () => {
      live = false
      clearTimeout(t)
    }
  }, [active, post.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const text = view?.text ?? original
  const code = view?.code ?? 'orig'
  const rtl = view?.code === 'ar' || view?.code === 'ur'
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-line bg-paper p-4 text-left shadow-sm sm:p-5">
      <a href={post.userID ? '#/u/' + encodeURIComponent(post.userID) : '#/home'} className="mb-3 flex items-center gap-3 px-1">
        <Avatar name={name} />
        <div className="min-w-0 leading-tight">
          <div className="truncate text-[15px] font-semibold">{name}</div>
          <div className="truncate text-[13px] text-mute">
            {subject || 'Student'}
            {post._ts ? <span className="text-mute/70"> · {ago(post._ts)}</span> : null}
          </div>
        </div>
      </a>
      <div className="relative aspect-[4/3] shrink-0 overflow-hidden rounded-xl bg-line/50">
        {url && <img src={url} alt="" onLoad={(e) => setOk(e.currentTarget.naturalWidth > 1)} className={ok ? 'size-full object-cover' : 'pointer-events-none absolute size-px opacity-0'} />}
        {!ok && (
          <div className="grid size-full place-items-center px-7" style={{ background: `linear-gradient(150deg, ${ta}, ${tb})` }}>
            <Words text={text} k={code} rtl={rtl} big />
          </div>
        )}
      </div>
      {ok && (
        <div className="min-h-[72px] px-1 pt-3.5">
          <Words text={text} k={code} rtl={rtl} />
        </div>
      )}
      <div className="mt-auto flex items-center justify-between border-t border-line/70 px-1 pt-3">
        <span className="text-[12.5px] text-mute">{view ? 'Translated · Show original' : busy ? 'Translating…' : 'Original text'}</span>
        <span className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[13px] font-medium text-[#3c493f]">
          {busy ? <span className="size-3.5 animate-spin rounded-full border-2 border-brand/25 border-t-brand" /> : <TranslateIcon />}
          {view ? view.label : 'Translate'}
          <ChevronIcon />
        </span>
      </div>
    </div>
  )
}

function Carousel() {
  const latest = useLatest(3)
  const slides: Slide[] = [
    ...latest.map((post, i): Slide => ({ key: post.id, kind: 'post', post, n: i, head: 'Fresh from your campus.', sub: 'The latest posts from real students.' })),
    { key: 'translate', kind: 'card', title: 'Translate', node: <LangVisual />, head: 'Read it in your language.', sub: 'Pick Nepali, Hindi, Spanish and more.' },
    { key: 'campus', kind: 'card', title: 'Your campus', node: <FeedVisual />, head: 'One calm feed.', sub: 'Everyone on campus, newest first.' },
  ]
  const [idx, setIdx] = useState(0)
  const [hold, setHold] = useState(false)
  const n = slides.length
  useEffect(() => {
    if (hold) return
    const t = setInterval(() => setIdx((i) => (i + 1) % n), 6500)
    return () => clearInterval(t)
  }, [hold, n])
  const go = (d: number) => {
    setHold(true)
    setIdx((i) => (i + d + n) % n)
  }
  return (
    <div>
      <motion.div
        onPanEnd={(_, info) => {
          if (info.offset.x < -40) go(1)
          else if (info.offset.x > 40) go(-1)
        }}
        style={{ touchAction: 'pan-y' }}
        className="relative mx-auto h-[520px] w-full max-w-[1000px] cursor-grab [perspective:1400px]"
      >
        {slides.map((sl, i) => {
          let pos = i - idx
          if (pos > n / 2) pos -= n
          if (pos < -n / 2) pos += n
          const shown = Math.abs(pos) <= 1
          return (
            <motion.div
              key={sl.key}
              animate={{ x: `${Math.max(-2, Math.min(2, pos)) * 64}%`, scale: pos === 0 ? 1 : 0.82, opacity: pos === 0 ? 1 : shown ? 0.4 : 0, rotateY: pos * -16 }}
              transition={{ duration: 0.9, ease: EASE }}
              className="absolute inset-x-0 top-0 mx-auto h-full w-[min(78vw,400px)]"
              style={{ zIndex: pos === 0 ? 2 : 1, pointerEvents: pos === 0 ? 'auto' : 'none' }}
            >
              {sl.kind === 'post' ? <PostSlide post={sl.post} active={pos === 0} n={sl.n} /> : <CardFrame title={sl.title}>{sl.node}</CardFrame>}
            </motion.div>
          )
        })}
      </motion.div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={idx} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4 }} className="mx-auto mt-8 h-[84px] max-w-[520px] text-center sm:h-[92px]">
          <h3 className="text-[26px] font-semibold leading-[1.2] text-ink sm:text-[34px]">{slides[idx].head}</h3>
          <p className="mt-3 text-[16px] leading-relaxed text-mute">{slides[idx].sub}</p>
        </motion.div>
      </AnimatePresence>
      <div className="mt-8 flex items-center justify-center gap-5">
        <button onClick={() => go(-1)} aria-label="Previous" className="grid size-11 place-items-center rounded-full border border-line text-ink transition-colors hover:bg-[#e3ebe7]">
          <ChevronIcon className="rotate-90" />
        </button>
        <div className="flex items-center gap-2.5">
          {slides.map((x, i) => (
            <button key={x.key} aria-label={'Slide ' + (i + 1)} onClick={() => { setHold(true); setIdx(i) }} className={`h-2 rounded-full bg-ink transition-all duration-500 ${i === idx ? 'w-7' : 'w-2 opacity-35'}`} />
          ))}
        </div>
        <button onClick={() => go(1)} aria-label="Next" className="grid size-11 place-items-center rounded-full border border-line text-ink transition-colors hover:bg-[#e3ebe7]">
          <ChevronIcon className="-rotate-90" />
        </button>
      </div>
    </div>
  )
}
/* ---------- the page ---------- */

export default function Landing() {
  const hero = useRef<HTMLDivElement>(null)
  const row = [...LANGS, ...LANGS]

  return (
    <div className="overflow-x-clip bg-cream">
      {/* top bar */}
      <header className="fixed inset-x-0 top-0 z-30 border-b border-line/60 bg-cream pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-5 sm:px-8">
          <Logo />
          <nav className="flex items-center gap-2 sm:gap-3">
            <a href="#/login" className="rounded-full px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-black/[.05]">Log in</a>
            <a href="#/signup" className="rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-cream transition-transform ">Create account</a>
          </nav>
        </div>
      </header>

      {/* hero */}
      <section ref={hero} className="relative px-5 pb-14 pt-28 text-center sm:px-8 sm:pt-32">
        <div className="relative mx-auto max-w-[900px]">
          <motion.h1 initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.08, ease: EASE }} className="text-[36px] font-semibold leading-[1.15] sm:text-[54px]">
            What your campus
            <br />
            is <span className="text-[#3c493f]">up to.</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2, ease: EASE }} className="mx-auto mt-5 max-w-[520px] text-[16px] leading-relaxed text-mute sm:text-[20px]">
            Share a photo and a few words with your course mates, and read everything in your own language.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.32, ease: EASE }} className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <a href="#/signup" className="inline-flex items-center rounded-lg bg-brand px-7 py-3 text-[15px] font-medium text-cream shadow-sm transition-transform ">Join UniPulse</a>
            <a href="#/home" className="inline-flex items-center rounded-lg border border-ink/20 bg-paper px-7 py-3 text-[15px] font-medium transition-colors hover:bg-paper">Browse the feed</a>
          </motion.div>
        </div>

              </section>

      {/* carousel */}
      <section className="relative px-5 pb-20 sm:px-8 sm:pb-24">
                <div className="relative mx-auto max-w-[1120px]">
          <Carousel />
        </div>
      </section>

      {/* languages */}
      <section className="overflow-hidden py-20 sm:py-28">
        <Reveal className="mx-auto mb-10 max-w-[640px] px-5 text-center">
          <h2 className="text-[28px] font-semibold leading-[1.2] sm:text-[36px]">Everyone reads along.</h2>
          <p className="mt-4 text-[17px] text-mute">A post written in English can be read in Nepali, Hindi, Arabic and ten more, with one tap.</p>
        </Reveal>
        <motion.div className="flex w-max gap-3" animate={{ x: ['0%', '-50%'] }} transition={{ duration: 38, repeat: Infinity, ease: 'linear' }}>
          {row.map((l, i) => (
            <span key={i} className="whitespace-nowrap rounded-full border border-line bg-paper px-6 py-3.5 text-[18px] font-medium sm:text-[22px]">
              {l.native}
            </span>
          ))}
        </motion.div>
      </section>

      {/* coming soon */}
      <section className="relative overflow-hidden bg-[#3c493f] px-5 py-24 sm:px-8 sm:py-32">
                <div className="relative mx-auto grid max-w-[1120px] items-center gap-14 md:grid-cols-2">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3.5 py-1.5 text-[12px] font-semibold text-[#7e8d85]">
              <span className="size-1.5 animate-pulse rounded-full bg-[#7e8d85]" /> Coming soon
            </span>
            <h2 className="mt-6 text-[30px] font-semibold leading-[1.2] text-white sm:text-[42px]">Say hello. Directly.</h2>
            <p className="mt-5 max-w-[42ch] text-[17px] leading-relaxed text-white/60">
              Next on UniPulse: message people from your campus and connect with them, right here. Study groups, new friends, one place.
            </p>
            <ul className="mt-8 space-y-3 text-[16px] text-white/85">
              {['Direct messages, translated for you', 'Find course mates by what they study', 'Study groups for modules and societies'].map((t) => (
                <li key={t} className="flex items-center gap-3">
                  <span className="grid size-6 place-items-center rounded-full bg-[#3c493f]/20 text-[#7e8d85]"><CheckIcon /></span>
                  {t}
                </li>
              ))}
            </ul>
            <a href="#/messages" className="mt-8 inline-flex rounded-lg bg-paper px-7 py-3 text-[15px] font-medium text-ink">See a preview</a>
          </Reveal>
          <Reveal delay={0.15}>
            <ChatPreview dark />
          </Reveal>
        </div>
      </section>

      {/* final call */}
      <section className="px-4 py-20 sm:px-8 sm:py-24">
        <Reveal>
          <div className="relative mx-auto max-w-[1120px] overflow-hidden rounded-2xl border border-line bg-paper px-6 py-14 text-center text-ink sm:py-20">
            <h2 className="relative mx-auto max-w-[14ch] text-[30px] font-semibold leading-[1.2] sm:text-[42px]">Come and see what is happening.</h2>
            <a href="#/signup" className="relative mt-8 inline-flex rounded-lg bg-brand px-8 py-3 text-[15px] font-medium text-cream transition-transform hover:scale-[1.04] active:scale-95">Create your account</a>
          </div>
        </Reveal>
      </section>

      {/* footer */}
      <footer className="border-t border-line">
        <div className="mx-auto grid max-w-[1120px] gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-[34ch] text-[15px] leading-relaxed text-mute">A calm place for your campus to share, in every language.</p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-mute">Explore</h4>
            <ul className="mt-4 space-y-2.5 text-[15px]">
              <li><a className="hover:underline" href="#/login">Log in</a></li>
              <li><a className="hover:underline" href="#/signup">Create account</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-mute">Built with</h4>
            <p className="mt-4 text-[15px] leading-relaxed text-mute">Azure Static Web hosting, Logic Apps, Cosmos DB, Blob Storage, Azure Functions and Azure Translator.</p>
          </div>
        </div>
        <div className="border-t border-line">
          <div className="mx-auto flex max-w-[1120px] flex-col gap-1 px-5 py-6 text-[13px] text-mute sm:flex-row sm:justify-between sm:px-8">
            <span>© 2026 UniPulse</span>
            <span>COM682 Cloud Native Development · Ulster University</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
