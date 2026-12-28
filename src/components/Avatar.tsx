import { initials, tintFor } from '../lib/format'

export default function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const [a, b] = tintFor(name)
  return (
    <span
      aria-hidden="true"
      className="inline-grid shrink-0 place-items-center rounded-full font-semibold text-[#3c493f] select-none"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.36,
        background: `linear-gradient(145deg, ${a}, ${b})`,
        boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.08)',
      }}
    >
      {initials(name)}
    </span>
  )
}
