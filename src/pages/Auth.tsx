import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState, type ReactNode } from 'react'
import { loginUser, registerUser } from '../lib/api'
import { go, setMe } from '../lib/store'

const EASE = [0.22, 0.8, 0.2, 1] as const

/* ---------- little icons ---------- */
const I = (d: ReactNode) => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {d}
  </svg>
)
const MailI = () => I(<><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></>)
const LockI = () => I(<><rect x="4" y="10" width="16" height="10" rx="3" /><path d="M8 10V8a4 4 0 0 1 8 0v2" /></>)
const UserI = () => I(<><circle cx="12" cy="8" r="4" /><path d="M4 20c1-4 4-6 8-6s7 2 8 6" /></>)
const BookI = () => I(<><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 19V5" /></>)
const GitI = () => I(<><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" /></>)
const EyeI = ({ off }: { off: boolean }) =>
  I(off ? <><path d="M3 3l18 18" /><path d="M10.6 6.2A9.5 9.5 0 0 1 12 6c5 0 8.5 4.2 9.5 6-.4.8-1.3 2-2.6 3.2M6.5 7.6C4.3 9 2.9 11 2.5 12c1 1.8 4.5 6 9.5 6 1.5 0 2.8-.4 4-1" /></> : <><path d="M2.5 12C3.5 10 7 6 12 6s8.5 4 9.5 6c-1 2-4.5 6-9.5 6s-8.5-4-9.5-6z" /><circle cx="12" cy="12" r="3" /></>)

/* ---------- the multilingual hello ---------- */
const HELLO = ['Welcome', 'स्वागत छ', 'Bienvenido', 'ようこそ', 'Bienvenue', 'مرحبا', 'Willkommen', '환영합니다']
function Hello() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % HELLO.length), 2400)
    return () => clearInterval(t)
  }, [])
  return (
    <span className="relative inline-flex h-8 items-center overflow-hidden text-[15px] font-medium text-mute">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -14, filter: 'blur(6px)' }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          {HELLO[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/* ---------- form pieces ---------- */
function Field({ label, icon, right, ...rest }: { label: string; icon: ReactNode; right?: ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block px-1 text-[11.5px] font-semibold uppercase tracking-[0.09em] text-mute">{label}</span>
      <span className="group relative block">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-mute transition-colors group-focus-within:text-[#3c493f]">{icon}</span>
        <input
          {...rest}
          className="h-11 w-full rounded-2xl border border-ink/12 bg-paper pl-12 pr-12 text-[16px] outline-none transition-all placeholder:text-mute/55 hover:border-ink/25 focus:border-brand focus:bg-paper focus:ring-4 focus:ring-brand/10"
        />
        {right && <span className="absolute right-2 top-1/2 -translate-y-1/2">{right}</span>}
      </span>
    </label>
  )
}

function strength(p: string) {
  let s = 0
  if (p.length >= 6) s++
  if (p.length >= 10) s++
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++
  if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++
  return p ? Math.max(1, s) : 0
}

const SUBJECTS = ['Computing', 'Law', 'Business', 'Nursing', 'Design', 'Engineering', 'Psychology']
const YEARS = (() => {
  const y = new Date().getFullYear()
  const o: string[] = []
  for (let k = y; k >= y - 5; k--) o.push(`Sep ${k}`, `Jan ${k}`)
  return o
})()

export default function Auth({ start = 'login' }: { start?: 'login' | 'register' }) {
  const [mode, setMode] = useState<'login' | 'register'>(start)
  const [step, setStep] = useState(1)
  const [f, setF] = useState({ name: '', email: '', password: '', sex: 'Male', subject: '', year: YEARS[0], github: '' })
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [welcome, setWelcome] = useState('')
  const reg = mode === 'register'
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }))
  const str = strength(f.password)
  const strLabel = ['', 'Weak', 'Okay', 'Good', 'Strong'][str]
  const strColor = ['', 'bg-[#d3ddd7]', 'bg-[#7e8d85]', 'bg-[#3c493f]', 'bg-[#66766d]'][str]

  function switchMode(m: 'login' | 'register') {
    setMode(m)
    setStep(1)
    setMsg('')
  }

  function checkStep1() {
    const mail = f.email.trim().toLowerCase()
    if (reg && !f.name.trim()) return 'Enter your name.'
    if (!mail.includes('@') || !mail.includes('.')) return 'Enter a valid email.'
    if (f.password.length < 6) return 'Password must be at least 6 characters.'
    return ''
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setMsg('')
    const bad = checkStep1()
    if (bad) {
      setStep(1)
      return setMsg(bad)
    }
    if (reg && step === 1) return setStep(2)
    setBusy(true)
    try {
      const mail = f.email.trim().toLowerCase()
      const u = reg ? await registerUser({ ...f, email: mail }) : await loginUser(mail, f.password)
      setWelcome((u.name || f.name || '').split(' ')[0] || 'friend')
      setTimeout(() => {
        setMe(u)
        go('/home')
      }, 1300)
    } catch (er) {
      const m = (er as Error).message
      if (reg) setMsg(`Could not register (${m}). This email may already exist.`)
      else if (m === '401' || m === '404') setMsg('Wrong email or password.')
      else setMsg(`Login failed (${m}).`)
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-cream px-4 py-10 text-ink">
      <a href="#/" className="absolute left-4 top-4 text-sm font-medium text-mute hover:text-ink">
        ← Back to home
      </a>
      <div className="w-full max-w-[380px] border border-line bg-paper px-8 py-9 sm:rounded-sm">
        <a href="#/" className="block text-center text-[34px] font-semibold italic tracking-normal">
          UniPulse
        </a>
        <div className="mt-1 flex justify-center">
          <Hello />
        </div>
        <motion.form onSubmit={submit} className="mt-6 w-full" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1, ease: EASE }}>
          <div className="mb-6 flex rounded-lg bg-cream p-1">
            {(['login', 'register'] as const).map((m) => (
              <button key={m} type="button" onClick={() => switchMode(m)} className="relative h-9 flex-1 rounded-md text-sm font-medium">
                {mode === m && <motion.span layoutId="tab" className="absolute inset-0 rounded-md bg-paper shadow-sm" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                <span className={`relative transition-colors ${mode === m ? 'text-ink' : 'text-mute'}`}>{m === 'login' ? 'Log in' : 'Create account'}</span>
              </button>
            ))}
          </div>

          {reg && (
            <div className="mb-6 flex items-center gap-3">
              {[1, 2].map((n) => (
                <div key={n} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                  <motion.div className="h-full rounded-full bg-brand" initial={false} animate={{ width: step >= n ? '100%' : '0%' }} transition={{ duration: 0.5, ease: EASE }} />
                </div>
              ))}
              <span className="text-xs font-medium text-mute">Step {step} of 2</span>
            </div>
          )}

          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={mode + step} initial={{ opacity: 0, x: 22 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -22 }} transition={{ duration: 0.35, ease: EASE }} className="space-y-4">
              {(!reg || step === 1) && (
                <>
                  {reg && <Field label="Your name" icon={<UserI />} value={f.name} onChange={set('name')} autoComplete="name" placeholder="Your name" />}
                  <Field label="Email" icon={<MailI />} type="email" inputMode="email" value={f.email} onChange={set('email')} autoComplete="email" placeholder="you@ulster.ac.uk" />
                  <div>
                    <Field
                      label="Password"
                      icon={<LockI />}
                      type={show ? 'text' : 'password'}
                      value={f.password}
                      onChange={set('password')}
                      autoComplete={reg ? 'new-password' : 'current-password'}
                      placeholder="At least 6 characters"
                      right={
                        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="grid size-9 place-items-center rounded-full text-mute transition-colors hover:bg-black/[.05] hover:text-ink">
                          <EyeI off={show} />
                        </button>
                      }
                    />
                    {reg && f.password && (
                      <div className="mt-2.5 flex items-center gap-3 px-1">
                        <div className="flex flex-1 gap-1.5">
                          {[1, 2, 3, 4].map((n) => (
                            <span key={n} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${str >= n ? strColor : 'bg-line'}`} />
                          ))}
                        </div>
                        <span className="w-12 text-right text-xs font-medium text-mute">{strLabel}</span>
                      </div>
                    )}
                  </div>
                </>
              )}

              {reg && step === 2 && (
                <>
                  <div>
                    <Field label="What do you study?" icon={<BookI />} value={f.subject} onChange={set('subject')} placeholder="Computing Systems" />
                    <div className="mt-2.5 flex flex-wrap gap-2 px-0.5">
                      {SUBJECTS.map((s) => (
                        <button key={s} type="button" onClick={() => setF((x) => ({ ...x, subject: s }))} className={`rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors ${f.subject === s ? 'border-brand bg-brand-soft text-[#3c493f]' : 'border-line bg-paper text-mute hover:border-ink/25 hover:text-ink'}`}>
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="mb-1.5 block px-1 text-[11.5px] font-semibold uppercase tracking-[0.09em] text-mute">Sex</span>
                    <div className="grid grid-cols-3 gap-2">
                      {['Male', 'Female', 'Other'].map((s) => (
                        <button key={s} type="button" onClick={() => setF((x) => ({ ...x, sex: s }))} className={`h-12 rounded-2xl border text-[15px] font-medium transition-colors ${f.sex === s ? 'border-brand bg-brand-soft text-[#3c493f]' : 'border-ink/12 bg-paper text-mute hover:border-ink/25'}`}>
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Field label="GitHub link (optional)" icon={<GitI />} value={f.github} onChange={set('github')} placeholder="github.com/your-name" autoCapitalize="none" autoCorrect="off" />
                  <label className="block">
                    <span className="mb-1.5 block px-1 text-[11.5px] font-semibold uppercase tracking-[0.09em] text-mute">Year started</span>
                    <select value={f.year} onChange={set('year')} className="h-11 w-full rounded-2xl border border-ink/12 bg-paper px-4 text-[16px] outline-none transition-all hover:border-ink/25 focus:border-brand focus:ring-4 focus:ring-brand/10">
                      {YEARS.map((y) => (
                        <option key={y}>{y}</option>
                      ))}
                    </select>
                  </label>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          <AnimatePresence>
            {msg && (
              <motion.p initial={{ opacity: 0, y: -4, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-4 rounded-2xl bg-danger/8 px-4 py-3 text-sm font-medium text-danger" role="alert">
                {msg}
              </motion.p>
            )}
          </AnimatePresence>

          <div className="mt-7 flex gap-3">
            {reg && step === 2 && (
              <button type="button" onClick={() => setStep(1)} className="h-11 rounded-lg border border-line bg-paper px-6 text-[15px] font-medium transition-colors hover:bg-paper">
                Back
              </button>
            )}
            <button disabled={busy} className="relative h-11 flex-1 overflow-hidden rounded-lg bg-brand text-[15px] font-semibold text-cream transition-opacity hover:opacity-90 disabled:opacity-50">
              {busy ? 'Please wait…' : reg ? (step === 1 ? 'Continue' : 'Create my account') : 'Log in'}
            </button>
          </div>

          <p className="mt-6 text-center text-sm text-mute">
            {reg ? 'Already have an account? ' : 'New to UniPulse? '}
            <button type="button" onClick={() => switchMode(reg ? 'login' : 'register')} className="font-semibold text-[#3c493f] hover:underline">
              {reg ? 'Log in' : 'Create an account'}
            </button>
          </p>
        </motion.form>
      </div>
      <p className="mt-6 text-sm text-mute">COM682 · Ulster University</p>

      {/* ---------- the welcome moment ---------- */}
      <AnimatePresence>
        {welcome && (
          <motion.div className="fixed inset-0 z-50 grid place-items-center bg-brand text-cream" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <div className="text-center">
              <motion.svg width="84" height="84" viewBox="0 0 84 84" fill="none" className="mx-auto">
                <motion.circle cx="42" cy="42" r="38" stroke="white" strokeWidth="3" strokeOpacity=".35" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />
                <motion.path d="M26 43l11 11 21-23" stroke="white" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.5 }} />
              </motion.svg>
              <motion.h2 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.5 }} className="mt-6 text-[38px] font-semibold tracking-normal">
                {reg ? 'Welcome' : 'Welcome back'}, {welcome}.
              </motion.h2>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
