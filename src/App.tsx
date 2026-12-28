import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import Avatar from './components/Avatar'
import { HomeIcon, PlusIcon, UserIcon } from './components/Icons'
import Auth from './pages/Auth'
import Create from './pages/Create'
import Detail from './pages/Detail'
import Feed from './pages/Feed'
import Landing from './pages/Landing'
import Messages from './pages/Messages'
import { MessageIcon } from './components/ChatPreview'
import Profile from './pages/Profile'
import { go, useMe, useRoute } from './lib/store'

const NAV = [
  { to: '/home', label: 'Home', Icon: HomeIcon },
  { to: '/post', label: 'Create', Icon: PlusIcon },
  { to: '/messages', label: 'Messages', Icon: MessageIcon },
  { to: '/profile', label: 'Profile', Icon: UserIcon },
]
const MOBILE_NAV = [NAV[0], NAV[2], NAV[1], NAV[3]]

function Logo({ className = '' }: { className?: string }) {
  return (
    <a href="#/home" className={`inline-flex items-baseline text-[22px] font-semibold tracking-normal text-ink ${className}`}>
      UniPulse
      <span className="ml-[3px] inline-block size-[7px] rounded-full bg-brand" />
    </a>
  )
}

/* the little window that asks a visitor to log in */
function LoginPrompt({ what }: { what: string }) {
  const close = () => go('/home')
  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-5 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={close}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.97 }}
        transition={{ duration: 0.4, ease: [0.22, 0.8, 0.2, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[400px] rounded-xl bg-paper p-7 text-center shadow-2xl sm:p-9"
      >
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-brand-soft text-[#3c493f]">
          <UserIcon width={26} height={26} />
        </span>
        <h2 className="mt-5 text-[26px] font-semibold leading-tight tracking-normal">Join UniPulse</h2>
        <p className="mt-2 text-[15.5px] leading-relaxed text-mute">Log in or create a free account to {what}.</p>
        <div className="mt-7 space-y-2.5">
          <a href="#/signup" className="flex h-12 items-center justify-center rounded-lg bg-ink text-[15px] font-medium text-white transition-transform active:scale-[.98]">
            Create account
          </a>
          <a href="#/login" className="flex h-12 items-center justify-center rounded-lg border border-line text-[15px] font-medium transition-colors hover:bg-cream">
            Log in
          </a>
          <button onClick={close} className="h-10 text-sm font-medium text-mute hover:text-ink">
            Not now
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function App() {
  const me = useMe()
  const path = useRoute()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [path])

  if (!me && (path === '/login' || path === '/signup')) return <Auth key={path} start={path === '/signup' ? 'register' : 'login'} />
  if (!me && path === '/') return <Landing />

  const section = '/' + (path.split('/')[1] || 'home')
  const guestBlocked = !me && (section === '/post' || section === '/profile')
  const active = (to: string) =>
    to === '/home'
      ? section === '/home' || section === '/p'
      : section === to || (to === '/profile' && !!me && path === '/u/' + encodeURIComponent(me.id))

  let page = <Feed />
  if (guestBlocked) page = <Feed />
  else if (section === '/post') page = <Create />
  else if (section === '/messages') page = <Messages />
  else if (section === '/profile') page = <Profile />
  else if (section === '/u') page = <Profile uid={decodeURIComponent(path.slice(3))} />
  else if (section === '/p') page = <Detail id={decodeURIComponent(path.slice(3))} />

  return (
    <div className="min-h-dvh">
      {/* tablet and laptop: menu on the left */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[84px] flex-col border-r border-line bg-cream/80 px-3 py-7 backdrop-blur md:flex lg:w-[248px] lg:px-6">
        <Logo className="mb-10 hidden lg:inline-flex" />
        <a href="#/home" aria-label="UniPulse" className="mx-auto mb-10 grid size-10 place-items-center rounded-full bg-brand text-sm font-semibold text-cream lg:hidden">
          U
        </a>
        <nav className="flex flex-col gap-1.5">
          {NAV.map(({ to, label, Icon }) => (
            <a
              key={to}
              href={'#' + to}
              aria-current={active(to) ? 'page' : undefined}
              className={`flex h-12 items-center justify-center gap-3.5 rounded-2xl text-[15px] transition-colors lg:justify-start lg:px-4 ${
                active(to) ? 'bg-brand-soft font-semibold text-[#3c493f]' : 'text-mute hover:bg-black/[.04] hover:text-ink'
              }`}
            >
              <Icon />
              <span className="hidden lg:inline">{label}</span>
              {to === '/messages' && <span className="ml-auto hidden rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-[#3c493f] lg:inline">Soon</span>}
            </a>
          ))}
        </nav>
        {me ? (
          <button
            onClick={() => go('/profile')}
            className="mt-auto flex items-center justify-center gap-3 rounded-2xl p-2 text-left transition-colors hover:bg-black/[.04] lg:justify-start"
          >
            <Avatar name={me.name || '?'} size={38} />
            <span className="hidden min-w-0 leading-tight lg:block">
              <span className="block truncate text-sm font-semibold">{me.name}</span>
              <span className="block truncate text-xs text-mute">{me.subject || 'Student'}</span>
            </span>
          </button>
        ) : (
          <div className="mt-auto flex flex-col gap-2">
            <a href="#/signup" className="flex h-11 items-center justify-center rounded-lg bg-ink text-sm font-medium text-white">
              <span className="hidden lg:inline">Create account</span>
              <UserIcon className="lg:hidden" />
            </a>
            <a href="#/login" className="hidden h-11 items-center justify-center rounded-lg border border-line text-sm font-medium hover:bg-paper lg:flex">
              Log in
            </a>
          </div>
        )}
      </aside>

      {/* phone: small top bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line/70 bg-cream/85 px-5 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl md:hidden">
        <Logo />
        {me ? (
          <button onClick={() => go('/profile')} aria-label="Your profile">
            <Avatar name={me.name || '?'} size={34} />
          </button>
        ) : (
          <a href="#/login" className="rounded-full bg-brand px-4 py-2 text-sm font-medium text-cream">
            Log in
          </a>
        )}
      </header>

      <main className="md:pl-[84px] lg:pl-[248px]">
        <motion.div
          key={section}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 0.8, 0.2, 1] }}
          className="mx-auto w-full max-w-[640px] px-4 pb-32 pt-6 sm:px-6 md:pb-20 md:pt-12"
        >
          {page}
        </motion.div>
      </main>

      {/* phone: menu at the bottom */}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line/70 bg-cream/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-md items-center justify-around px-6 py-2">
          {MOBILE_NAV.map(({ to, label, Icon }) =>
            to === '/post' ? (
              <a
                key={to}
                href={'#' + to}
                aria-label="Create a post"
                className="grid size-12 place-items-center rounded-full bg-brand text-cream shadow-sm transition-transform active:scale-95"
              >
                <Icon />
              </a>
            ) : (
              <a
                key={to}
                href={'#' + to}
                aria-current={active(to) ? 'page' : undefined}
                className={`relative flex w-16 flex-col items-center gap-0.5 py-1 text-[11px] font-medium transition-colors ${
                  active(to) ? 'text-[#3c493f]' : 'text-mute'
                }`}
              >
                <Icon />
                {label}
                {to === '/messages' && <span className="absolute right-3 top-1 size-1.5 rounded-full bg-brand" />}
              </a>
            ),
          )}
        </div>
      </nav>

      <AnimatePresence>
        {guestBlocked && <LoginPrompt key="gate" what={section === '/post' ? 'share a photo or a few words' : 'see your profile'} />}
      </AnimatePresence>
    </div>
  )
}
