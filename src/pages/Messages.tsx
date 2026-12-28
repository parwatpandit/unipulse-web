import { motion } from 'motion/react'
import { useState } from 'react'
import ChatPreview from '../components/ChatPreview'
import { CheckIcon } from '../components/Icons'

const KEY = 'unipulseNotify'

const NEXT = [
  ['Direct messages', 'Chat one to one with people from your campus, in your own language.'],
  ['Connect', 'Find course mates by what they study and say hello.'],
  ['Study groups', 'Rooms for modules, societies and projects.'],
]

export default function Messages() {
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem(KEY) === '1'
    } catch {
      return false
    }
  })
  function toggle() {
    const v = !on
    setOn(v)
    try {
      localStorage.setItem(KEY, v ? '1' : '0')
    } catch {
      /* ignore */
    }
  }
  return (
    <>
      <div className="mb-8 px-1">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1 text-[12px] font-semibold text-[#3c493f]">
          <span className="size-1.5 animate-pulse rounded-full bg-brand" /> Coming soon
        </span>
        <h1 className="mt-4 text-[34px] font-semibold leading-[1.05] tracking-normal sm:text-[44px]">Say hello. Directly.</h1>
        <p className="mt-2 max-w-[44ch] text-[16px] leading-relaxed text-mute">
          Soon you will be able to message people from your campus and connect with them, right here on UniPulse.
        </p>
      </div>

      <ChatPreview />

      <div className="mt-10 space-y-3">
        {NEXT.map(([t, d], i) => (
          <motion.div key={t} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.6 }} className="rounded-xl border border-line bg-paper p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[17px] font-semibold tracking-normal">{t}</h3>
              <span className="rounded-full bg-cream px-2.5 py-1 text-[11px] font-semibold text-mute">Soon</span>
            </div>
            <p className="mt-1.5 text-[15px] leading-relaxed text-mute">{d}</p>
          </motion.div>
        ))}
      </div>

      <button
        onClick={toggle}
        className={`mt-8 inline-flex h-12 items-center gap-2 rounded-lg px-7 text-[15px] font-medium transition-all active:scale-[.98] ${on ? 'bg-brand-soft text-[#3c493f]' : 'bg-brand text-cream'}`}
      >
        {on ? (
          <>
            <CheckIcon /> You are on the list
          </>
        ) : (
          'Tell me when it is ready'
        )}
      </button>
    </>
  )
}
