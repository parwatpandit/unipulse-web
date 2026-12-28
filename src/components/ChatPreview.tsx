import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import Avatar from './Avatar'

export const MessageIcon = (p: React.SVGProps<SVGSVGElement>) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>
    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z" />
  </svg>
)

const LINES = [
  { me: false, who: 'Aisha K.', text: 'Are you free for the Cloud Native study group?' },
  { me: true, who: 'You', text: 'Yes! Library, 4pm?' },
  { me: false, who: 'Dev P.', text: 'तपाईंलाई भेट्न पाउँदा खुसी लाग्यो!', note: 'Translated · Nice to meet you!' },
  { me: false, who: 'Aisha K.', text: 'Perfect. Bring your notes.' },
]

/* A pretend chat that plays by itself. It shows what is coming, nothing is sent anywhere. */
export default function ChatPreview({ dark = false }: { dark?: boolean }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setN((x) => (x >= LINES.length + 2 ? 0 : x + 1)), 1400)
    return () => clearInterval(t)
  }, [])
  const shown = LINES.slice(0, n)
  const next = LINES[n]
  return (
    <div className={`mx-auto w-full max-w-[380px] rounded-xl border p-4 sm:p-5 ${dark ? 'border-white/10 bg-white/[.06]' : 'border-line bg-paper shadow-sm'}`}>
      <div className={`mb-4 flex items-center gap-3 border-b pb-3 ${dark ? 'border-white/10' : 'border-line/70'}`}>
        <Avatar name="Study group" size={36} />
        <div className="leading-tight">
          <div className={`text-[15px] font-semibold ${dark ? 'text-white' : 'text-ink'}`}>Cloud Native study group</div>
          <div className={`text-xs ${dark ? 'text-white/55' : 'text-mute'}`}>3 people · online</div>
        </div>
      </div>
      <div className="flex min-h-[250px] flex-col justify-end gap-2.5">
        <AnimatePresence initial={false}>
          {shown.map((l, i) => (
            <motion.div
              key={i}
              layout
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 0.8, 0.2, 1] }}
              className={`max-w-[82%] ${l.me ? 'self-end' : 'self-start'}`}
            >
              <div
                className={`rounded-xl px-4 py-2.5 text-[14.5px] leading-snug ${
                  l.me ? 'rounded-br-md bg-brand text-cream' : dark ? 'rounded-bl-md bg-white/10 text-white' : 'rounded-bl-md bg-cream text-ink'
                }`}
              >
                {l.text}
              </div>
              {l.note && <div className={`mt-1 px-1 text-[11px] ${dark ? 'text-[#7e8d85]' : 'text-[#3c493f]'}`}>{l.note}</div>}
            </motion.div>
          ))}
          {next && !next.me && n < LINES.length && (
            <motion.div key="typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={`flex w-fit gap-1 self-start rounded-full px-4 py-3 ${dark ? 'bg-white/10' : 'bg-cream'}`}>
              {[0, 1, 2].map((d) => (
                <motion.span key={d} className={`size-1.5 rounded-full ${dark ? 'bg-white/60' : 'bg-mute'}`} animate={{ y: [0, -4, 0] }} transition={{ duration: 0.9, repeat: Infinity, delay: d * 0.15 }} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
