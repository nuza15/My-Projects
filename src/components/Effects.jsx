import { useEffect, useState } from 'react'
import { Star } from './Icons'

const COLORS = ['#ff2bd6', '#22e4ff', '#c8ff2e', '#ffffff', '#7b2bff']
const STAR = (c) => `<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 0c.9 6.6 5.4 11.1 12 12-6.6.9-11.1 5.4-12 12-.9-6.6-5.4-11.1-12-12C6.6 11.1 11.1 6.6 12 0z" fill="${c}"/></svg>`

export function spark(x, y, spread = 40, size = 0) {
  const el = document.createElement('div')
  const s = size || 8 + Math.random() * 14
  const a = Math.random() * Math.PI * 2, d = spread * (0.4 + Math.random())
  el.className = 'spark'
  el.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d + 20}px`
  el.innerHTML = STAR(COLORS[(Math.random() * COLORS.length) | 0])
  el.addEventListener('animationend', () => el.remove())
  document.body.appendChild(el)
}

export function burst(x, y, n = 12) {
  for (let i = 0; i < n; i++) spark(x, y, 90, 10 + Math.random() * 16)
}

// Sparkle trail behind the mouse, and a burst of stars on every click or tap.
export function Sparkles() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let last = 0
    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      const now = performance.now()
      if (now - last < 35) return
      last = now
      spark(e.clientX, e.clientY, 30)
    }
    const down = (e) => burst(e.clientX, e.clientY, 8)
    addEventListener('pointermove', move)
    addEventListener('pointerdown', down)
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerdown', down) }
  }, [])
  return null
}

const BOOT = ['NUTSA OS 2000  (c) Nutsa Razmadze', 'Loading react.dll ............ OK', 'Loading tailwind.css ......... OK', 'Loading creativity.sys ....... OK', 'Mounting C:\\PROJECTS ....... 12 found', 'Starting desktop ...']

// Boot screen. Click or press any key to skip.
export function Boot() {
  const [p, setP] = useState(0)
  const [gone, setGone] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    if (gone) return
    const id = setInterval(() => setP((v) => Math.min(100, v + 4)), 55)
    const skip = () => setP(100)
    addEventListener('keydown', skip)
    addEventListener('pointerdown', skip)
    return () => { clearInterval(id); removeEventListener('keydown', skip); removeEventListener('pointerdown', skip) }
  }, [gone])
  useEffect(() => {
    if (p >= 100 && !gone) { const t = setTimeout(() => setGone(true), 380); return () => clearTimeout(t) }
  }, [p, gone])
  if (gone) return null
  const shown = Math.ceil((p / 100) * BOOT.length)
  return (
    <div className={`fixed inset-0 z-[100] grid place-items-center bg-navy p-6 transition-opacity duration-300 ${p >= 100 ? 'opacity-0' : ''}`} aria-hidden="true">
      <div className="w-full max-w-[560px]">
        <div className="flex items-center gap-4">
          <Star className="size-14 animate-spin-slow" fill="#ff2bd6" />
          <p className="chrome font-display text-[clamp(40px,10vw,72px)] font-black leading-none">NUTSA OS</p>
        </div>
        <div className="mt-6 min-h-[150px] pixel text-[13px] leading-relaxed text-cyan sm:text-[14px]">
          {BOOT.slice(0, shown).map((l) => <p key={l}>{l}</p>)}
        </div>
        <div className="mt-4 flex gap-1 rounded-md border-2 border-white/80 p-1">
          {Array.from({ length: 20 }, (_, i) => (
            <span key={i} className={`h-5 flex-1 rounded-[2px] transition-colors ${i < p / 5 ? (i % 2 ? 'bg-pink' : 'bg-lime') : 'bg-white/10'}`} />
          ))}
        </div>
        <p className="mt-4 pixel text-[12px] text-white/60">click or press any key to skip</p>
      </div>
    </div>
  )
}

// The fixed vaporwave backdrop: holo sky, chrome sun and a moving neon grid floor.
export function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-navy">
      <div className="holo absolute inset-x-0 top-0 h-[58%]" />
      <div className="absolute left-1/2 top-[58%] size-[46vmin] -translate-x-1/2 -translate-y-[78%] rounded-full" style={{ background: 'linear-gradient(180deg,#fff36b,#ff9a3c 45%,#ff2bd6)', maskImage: 'linear-gradient(#000 52%,transparent 52%),repeating-linear-gradient(180deg,#000 0 12px,transparent 12px 18px)', WebkitMaskImage: 'linear-gradient(#000 52%,transparent 52%),repeating-linear-gradient(180deg,#000 0 12px,transparent 12px 18px)' }} />
      <div className="absolute inset-x-0 top-[58%] h-[2px] bg-white shadow-[0_0_24px_6px_#ff2bd6]" />
      <div className="absolute -inset-x-[40%] top-[58%] h-[60%] grid-floor" />
      {[['8%', '12%', 'size-10', '#fff'], ['86%', '18%', 'size-14', '#c8ff2e'], ['72%', '40%', 'size-6', '#fff'], ['18%', '44%', 'size-8', '#22e4ff'], ['50%', '8%', 'size-5', '#ff2bd6']].map(([l, t, s, c], i) => (
        <div key={i} className="absolute animate-floaty" style={{ left: l, top: t, animationDelay: `${i * -1.3}s` }}>
          <Star className={s} fill={c} />
        </div>
      ))}
    </div>
  )
}
