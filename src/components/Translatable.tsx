import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { LANGS, isRtl, translateText, type Lang } from '../lib/translate'
import { CheckIcon, ChevronIcon, TranslateIcon } from './Icons'
import Popover from './Popover'

/* Smoothly follows the height of whatever is inside, so nothing jumps. */
function AutoHeight({ children }: { children: React.ReactNode }) {
  const inner = useRef<HTMLDivElement>(null)
  const [h, setH] = useState<number | 'auto'>('auto')
  useEffect(() => {
    if (!inner.current) return
    const ro = new ResizeObserver(([e]) => setH(e.contentRect.height))
    ro.observe(inner.current)
    return () => ro.disconnect()
  }, [])
  return (
    <motion.div
      animate={{ height: h }}
      initial={false}
      transition={{ duration: 0.5, ease: [0.22, 0.8, 0.2, 1] }}
      style={{ overflow: 'hidden' }}
    >
      <div ref={inner}>{children}</div>
    </motion.div>
  )
}

const parent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.03, delayChildren: 0.02 } },
  out: { transition: { staggerChildren: 0.012 } },
}
const word = {
  hidden: { opacity: 0, y: 9, filter: 'blur(7px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: [0.22, 0.8, 0.2, 1] as const } },
  out: { opacity: 0, y: -7, filter: 'blur(5px)', transition: { duration: 0.22 } },
}

/* The words fade out, then the new words fade in one by one. */
function Morph({ text, k, rtl, className }: { text: string; k: string; rtl: boolean; className: string }) {
  const words = text.split(/(\s+)/)
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.p
        key={k}
        dir={rtl ? 'rtl' : 'ltr'}
        variants={parent}
        initial="hidden"
        animate="show"
        exit="out"
        className={className}
      >
        {words.map((w, i) =>
          /^\s+$/.test(w) ? (
            w
          ) : (
            <motion.span key={i} variants={word} style={{ display: 'inline-block', whiteSpace: 'pre-wrap' }}>
              {w}
            </motion.span>
          ),
        )}
      </motion.p>
    </AnimatePresence>
  )
}

export default function Translatable({
  text,
  textClass = 'text-[15.5px] leading-relaxed text-ink',
  tone = 'default',
}: {
  text: string
  textClass?: string
  tone?: 'default' | 'tile'
}) {
  const [lang, setLang] = useState<Lang | null>(null)
  const [shown, setShown] = useState(text)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [open, setOpen] = useState(false)
  const [version, setVersion] = useState(0)
  const token = useRef(0)

  /* if the caption is edited, show the new original */
  useEffect(() => {
    setLang(null)
    setShown(text)
    setErr('')
  }, [text])

  async function pick(l: Lang | null) {
    setOpen(false)
    setErr('')
    const t = ++token.current
    if (!l) {
      setLang(null)
      setShown(text)
      setVersion((v) => v + 1)
      return
    }
    setBusy(true)
    try {
      const out = await translateText(text, l.code)
      if (t !== token.current) return
      setLang(l)
      setShown(out)
      setVersion((v) => v + 1)
    } catch (e) {
      if (t === token.current) setErr((e as Error).message || 'Could not translate')
    } finally {
      if (t === token.current) setBusy(false)
    }
  }

  const soft = tone === 'tile' ? 'bg-white/55 hover:bg-white/80' : 'bg-transparent hover:bg-brand-soft'

  return (
    <div>
      <motion.div animate={{ opacity: busy ? 0.45 : 1 }} transition={{ duration: 0.25 }}>
        <AutoHeight>
          <Morph
            text={shown}
            k={(lang?.code ?? 'orig') + version}
            rtl={!!lang && isRtl(lang.code)}
            className={`${textClass} whitespace-pre-wrap [overflow-wrap:anywhere]`}
          />
        </AutoHeight>
      </motion.div>

      <div
        className={`mt-4 flex min-h-8 items-center justify-between gap-3 border-t pt-3 ${
          tone === 'tile' ? 'border-black/[.08]' : 'border-line/70'
        }`}
      >
        <div className="min-w-0 text-[12.5px] text-mute">
          <AnimatePresence mode="wait" initial={false}>
            {err ? (
              <motion.span key="e" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-danger">
                {err}
              </motion.span>
            ) : lang ? (
              <motion.span key="t" initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                Translated to {lang.name} ·{' '}
                <button onClick={() => pick(null)} className="font-medium text-[#3c493f] underline-offset-2 hover:underline">
                  Show original
                </button>
              </motion.span>
            ) : (
              <motion.span key="o" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                Original text
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <Popover
          open={open}
          onClose={() => setOpen(false)}
          button={
            <button
              onClick={() => setOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={open}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[13px] font-medium text-[#3c493f] transition-colors ${soft}`}
            >
              {busy ? (
                <span className="size-3.5 animate-spin rounded-full border-2 border-brand/25 border-t-brand" />
              ) : (
                <TranslateIcon />
              )}
              <span lang={lang?.code}>{lang ? lang.native : 'Translate'}</span>
              <ChevronIcon className={`transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
          }
        >
          {lang && (
            <>
              <button
                role="menuitem"
                onClick={() => pick(null)}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ink hover:bg-brand-soft"
              >
                Original
              </button>
              <div className="mx-2 my-1 h-px bg-line" />
            </>
          )}
          {LANGS.map((l) => (
            <button
              key={l.code}
              role="menuitem"
              onClick={() => pick(l)}
              className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-ink hover:bg-brand-soft"
            >
              <span>{l.name}</span>
              <span className="flex items-center gap-1.5 text-mute" lang={l.code}>
                {l.native}
                {lang?.code === l.code && <CheckIcon className="text-[#3c493f]" />}
              </span>
            </button>
          ))}
        </Popover>
      </div>
    </div>
  )
}
