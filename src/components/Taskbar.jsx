import { useEffect, useState } from 'react'
import Icon, { Star } from './Icons'
import { SOCIALS } from '../data'

const LINKS = [
  { href: '#top', label: 'Home', icon: 'user' },
  { href: '#projects', label: 'Projects', icon: 'folder' },
  { href: '#player', label: 'Player 1', icon: 'code' },
  { href: '#achievements', label: 'Achievements', icon: 'trophy' },
  { href: '#contact', label: 'Say hi', icon: 'mail' },
]

export default function Taskbar() {
  const [open, setOpen] = useState(false)
  const [chaos, setChaos] = useState(false)
  const [time, setTime] = useState('')
  const [active, setActive] = useState('#top')

  useEffect(() => {
    const fmt = () => setTime(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tbilisi', hour: '2-digit', minute: '2-digit' }).format(new Date()))
    fmt()
    const id = setInterval(fmt, 30000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive('#' + e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    LINKS.forEach((l) => { const el = document.querySelector(l.href); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [])

  useEffect(() => { document.documentElement.classList.toggle('chaos', chaos) }, [chaos])

  useEffect(() => {
    if (!open) return
    const close = (e) => { if (!e.target.closest('[data-start]')) setOpen(false) }
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    addEventListener('pointerdown', close); addEventListener('keydown', esc)
    return () => { removeEventListener('pointerdown', close); removeEventListener('keydown', esc) }
  }, [open])

  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-[70] flex h-16 items-center gap-2 border-t-[3px] border-navy bg-silver px-2 sm:px-3">
      <div className="relative" data-start>
        <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="glossy !min-h-11 !px-4" style={{ '--g': 'linear-gradient(90deg,#ff2bd6,#7b2bff)' }}>
          <Star className="size-5" fill="#c8ff2e" /><span className="text-white [text-shadow:0_1px_0_#0b0730]">start</span>
        </button>
        {open && (
          <div className="win absolute bottom-[calc(100%+14px)] left-0 w-[270px] overflow-hidden">
            <div className="flex">
              <div className="flex w-10 items-end justify-center bg-gradient-to-b from-pink to-violet pb-3">
                <span className="font-display text-[15px] font-black text-white [writing-mode:vertical-rl] rotate-180">NUTSA OS</span>
              </div>
              <ul className="flex-1 p-2">
                {LINKS.map((l) => (
                  <li key={l.href}><a href={l.href} onClick={() => setOpen(false)} className="flex min-h-11 items-center gap-3 rounded-md px-3 font-bold hover:bg-navy hover:text-white"><Icon name={l.icon} className="size-5" />{l.label}</a></li>
                ))}
                <li className="my-1 border-t-2 border-dashed border-navy/30" />
                {SOCIALS.map((s) => (
                  <li key={s.name}><a href={s.href} target="_blank" rel="noopener" className="flex min-h-10 items-center gap-3 rounded-md px-3 text-[15px] hover:bg-navy hover:text-white"><Icon name={s.icon} className="size-[18px]" />{s.name}</a></li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      <div className="hidden min-w-0 flex-1 gap-1.5 md:flex">
        {LINKS.slice(1).map((l) => (
          <a key={l.href} href={l.href} className={`flex min-h-11 min-w-0 items-center gap-2 rounded-md border-2 border-navy px-3 text-[14px] font-bold transition-colors ${active === l.href ? 'bg-navy text-white shadow-[inset_2px_2px_0_rgba(0,0,0,.4)]' : 'bg-white hover:bg-lime'}`}>
            <Icon name={l.icon} className="size-4 shrink-0" /><span className="truncate">{l.label}</span>
          </a>
        ))}
      </div>

      <div className="ml-auto flex items-center gap-2 rounded-md border-2 border-navy bg-white px-2 py-1.5">
        <button type="button" aria-pressed={chaos} onClick={() => setChaos((c) => !c)} title="Chaos mode"
          className={`flex min-h-9 items-center gap-1.5 rounded px-2 pixel text-[12px] transition-colors ${chaos ? 'bg-pink text-white' : 'hover:bg-lime'}`}>
          <Star className={`size-4 ${chaos ? 'animate-spin-slow' : ''}`} fill="currentColor" /> chaos
        </button>
        <span className="pixel text-[13px] tabular-nums">{time}</span>
      </div>
    </nav>
  )
}
