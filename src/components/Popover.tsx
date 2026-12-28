import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

/* A small menu that opens up or down, depending on where there is room. */
export default function Popover({
  open,
  onClose,
  button,
  children,
  align = 'right',
  width = 224,
}: {
  open: boolean
  onClose: () => void
  button: ReactNode
  children: ReactNode
  align?: 'left' | 'right'
  width?: number
}) {
  const box = useRef<HTMLDivElement>(null)
  const [up, setUp] = useState(false)

  useLayoutEffect(() => {
    if (!open || !box.current) return
    const r = box.current.getBoundingClientRect()
    setUp(window.innerHeight - r.bottom < 330 && r.top > 330)
  }, [open])

  useEffect(() => {
    if (!open) return
    const down = (e: MouseEvent | TouchEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) onClose()
    }
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('mousedown', down)
    document.addEventListener('touchstart', down)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('mousedown', down)
      document.removeEventListener('touchstart', down)
      document.removeEventListener('keydown', key)
    }
  }, [open, onClose])

  return (
    <div ref={box} className="relative inline-block">
      {button}
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, scale: 0.96, y: up ? 6 : -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: up ? 4 : -4 }}
            transition={{ duration: 0.16, ease: [0.2, 0.8, 0.2, 1] }}
            style={{ width, transformOrigin: `${align} ${up ? 'bottom' : 'top'}` }}
            className={`absolute z-30 max-h-[min(20rem,60vh)] overflow-y-auto rounded-2xl border border-line bg-paper p-1.5 shadow-sm ${
              align === 'right' ? 'right-0' : 'left-0'
            } ${up ? 'bottom-full mb-2' : 'top-full mt-2'}`}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
