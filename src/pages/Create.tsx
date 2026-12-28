import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { checkCaption, createPost } from '../lib/api'
import { CheckIcon, ImageIcon } from '../components/Icons'
import { emptyImage, shrinkImage } from '../lib/format'
import { getMe, go } from '../lib/store'

type Kind = { s: 'idle' | 'checking' | 'ok' | 'bad'; msg: string }

export default function Create() {
  const me = getMe()!
  const [text, setText] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [over, setOver] = useState(false)
  const [kind, setKind] = useState<Kind>({ s: 'idle', msg: '' })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!file) return setPreview('')
    const u = URL.createObjectURL(file)
    setPreview(u)
    return () => URL.revokeObjectURL(u)
  }, [file])

  /* "kind check": wait until the person stops typing, then ask the function */
  useEffect(() => {
    const t = text.trim()
    if (t.length < 3) return setKind({ s: 'idle', msg: '' })
    setKind({ s: 'checking', msg: '' })
    let live = true
    const id = setTimeout(async () => {
      const r = await checkCaption(t)
      if (live) setKind({ s: r.ok ? 'ok' : 'bad', msg: r.message })
    }, 700)
    return () => {
      live = false
      clearTimeout(id)
    }
  }, [text])

  function pick(f?: File | null) {
    if (f && f.type.startsWith('image/')) setFile(f)
    else if (f) setErr('Please choose a picture.')
  }

  async function submit() {
    setErr('')
    const t = text.trim()
    if (!t) return setErr('Write something first.')
    setBusy(true)
    try {
      const r = await checkCaption(t)
      if (!r.ok) {
        setKind({ s: 'bad', msg: r.message })
        setBusy(false)
        return
      }
      const f = file ? await shrinkImage(file) : await emptyImage()
      await createPost(me, t, f)
      go('/home')
    } catch (e) {
      setErr('Could not post (' + (e as Error).message + ')')
      setBusy(false)
    }
  }

  return (
    <>
      <div className="mb-7 px-1">
        <h1 className="text-[34px] font-semibold leading-[1.05] tracking-normal sm:text-[44px]">Share something.</h1>
        <p className="mt-2 text-[16px] text-mute">A photo and a few words is plenty.</p>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          pick(e.dataTransfer.files[0])
        }}
        className={`relative overflow-hidden rounded-xl border transition-colors ${
          over ? 'border-brand bg-brand-soft' : preview ? 'border-transparent' : 'border-dashed border-ink/20 bg-paper'
        }`}
      >
        <input ref={input} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
        <AnimatePresence mode="wait" initial={false}>
          {preview ? (
            <motion.div key="p" initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="relative">
              <img src={preview} alt="Your photo" className="max-h-[62vh] w-full rounded-xl object-cover" />
              <div className="absolute right-3 top-3 flex gap-2">
                <button onClick={() => input.current?.click()} className="h-9 rounded-lg bg-paper/90 px-4 text-sm font-medium shadow backdrop-blur">
                  Change photo
                </button>
                <button onClick={() => setFile(null)} className="h-9 rounded-lg bg-paper/90 px-4 text-sm font-medium shadow backdrop-blur">
                  Remove
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.button
              key="e"
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => input.current?.click()}
              className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 text-mute transition-colors hover:text-ink"
            >
              <span className="grid size-16 place-items-center rounded-full bg-cream">
                <ImageIcon />
              </span>
              <span className="text-[15px] font-medium text-ink">Add a photo</span>
              <span className="text-sm">Tap to choose, or drop one here. Optional.</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <label className="mb-2 mt-7 block px-1 text-xs font-semibold uppercase tracking-[0.08em] text-mute" htmlFor="cap">
        Caption
      </label>
      <div className="rounded-xl border border-ink/15 bg-paper p-4 transition-shadow focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10">
        <textarea
          id="cap"
          value={text}
          maxLength={200}
          rows={3}
          onChange={(e) => setText(e.target.value)}
          placeholder="What's on your mind?"
          className="w-full resize-none bg-transparent text-[17px] leading-relaxed outline-none placeholder:text-mute/70"
        />
        <div className="text-right text-xs text-mute">{text.length} / 200</div>
      </div>

      <div className="mt-3 min-h-6 px-1 text-sm" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          {kind.s === 'checking' && (
            <motion.span key="c" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-mute">
              Checking…
            </motion.span>
          )}
          {kind.s === 'ok' && (
            <motion.span key="o" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-1.5 font-medium text-[#3c493f]">
              <CheckIcon /> Kind check passed
            </motion.span>
          )}
          {kind.s === 'bad' && (
            <motion.span key="b" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="font-medium text-danger">
              {kind.msg || 'Please keep it kind. Try different words.'}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {err && <p className="mt-2 px-1 text-sm text-danger">{err}</p>}

      <div className="mt-6 flex gap-3">
        <button
          onClick={submit}
          disabled={busy || kind.s === 'bad'}
          className="h-12 rounded-lg bg-brand px-8 text-[15px] font-medium text-cream transition-transform active:scale-[.98] disabled:opacity-45"
        >
          {busy ? 'Sharing…' : 'Share with campus'}
        </button>
        <button onClick={() => go('/home')} className="h-12 rounded-lg border border-line bg-paper px-6 text-[15px] font-medium hover:bg-paper">
          Cancel
        </button>
      </div>
    </>
  )
}
