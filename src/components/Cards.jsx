import { useRef, useState } from 'react'
import Icon, { Star } from './Icons'
import Reveal from './Reveal'
import { PROJECTS, SOCIALS } from '../data'

// Chrome illustrations, one per project (viewBox 0 0 120 120).
const S = { fill: 'url(#chromeG)', stroke: '#0b0730', strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' }
const ART = {
  portfolio: (
    <>
      <rect x="14" y="18" width="92" height="66" rx="8" {...S} />
      <rect x="22" y="26" width="76" height="50" rx="3" fill="#0b0730" />
      <text x="60" y="64" textAnchor="middle" fontFamily="Unbounded" fontWeight="900" fontSize="30" fill="#ff2bd6">N</text>
      <path d="M50 84h20l4 14H46z" {...S} /><rect x="34" y="96" width="52" height="8" rx="4" {...S} />
    </>
  ),
  shop: (
    <>
      <path d="M22 44h76l-6 60a8 8 0 0 1-8 7H36a8 8 0 0 1-8-7z" {...S} />
      <path d="M42 44V34a18 18 0 0 1 36 0v10" fill="none" stroke="#0b0730" strokeWidth="4" strokeLinecap="round" />
      <path d="M60 96c-14-6-18-22-12-34 12 4 16 18 12 34zM60 96c12-8 26-8 30 2-10 8-22 6-30-2z" fill="#8a9a78" stroke="#0b0730" strokeWidth="2.5" />
    </>
  ),
  finance: (
    <>
      <rect x="12" y="16" width="96" height="88" rx="10" fill="#0a0f1c" stroke="#0b0730" strokeWidth="3" />
      <path d="M22 82 42 62l16 10 20-26 20 12" fill="none" stroke="#34d399" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={24 + i * 20} y={92 - [8, 4, 6, 3][i]} width="12" height={[8, 4, 6, 3][i]} fill="#a78bfa" />)}
      <rect x="22" y="26" width="34" height="8" rx="3" fill="url(#chromeG)" />
    </>
  ),
  travel: (
    <>
      <circle cx="60" cy="60" r="46" {...S} />
      <path d="M14 70 44 38l18 20 14-14 30 30" fill="#4aa8ff" stroke="#0b0730" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="84" cy="34" r="10" fill="#ffd23f" stroke="#0b0730" strokeWidth="3" />
      <path d="M60 96s-14-14-14-24a14 14 0 0 1 28 0c0 10-14 24-14 24z" fill="#ff6b57" stroke="#0b0730" strokeWidth="3" /><circle cx="60" cy="72" r="5" fill="#fff" />
    </>
  ),
  fitness: (
    <>
      <circle cx="60" cy="64" r="42" fill="#0d0d0d" stroke="#0b0730" strokeWidth="3" />
      <circle cx="60" cy="64" r="32" fill="none" stroke="#ff5a1f" strokeWidth="10" strokeDasharray="140 201" transform="rotate(-90 60 64)" />
      <rect x="52" y="10" width="16" height="12" rx="3" {...S} />
      <text x="60" y="72" textAnchor="middle" fontFamily="Unbounded" fontWeight="900" fontSize="20" fill="#f2f0ea">0:40</text>
    </>
  ),
  kanban: (
    <>
      <rect x="10" y="16" width="100" height="88" rx="10" {...S} />
      {[0, 1, 2].map((c) => (
        <g key={c}>
          {[0, 1, 2].slice(0, 3 - c).map((r) => <rect key={r} x={18 + c * 32} y={28 + r * 24} width="26" height="18" rx="4" fill={c === 1 && r === 0 ? '#2f5bff' : '#fff'} stroke="#0b0730" strokeWidth="2.5" />)}
        </g>
      ))}
      <path d="m88 80 6 6 12-14" fill="none" stroke="#2f5bff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  music: (
    <>
      <circle cx="60" cy="60" r="46" fill="#14121c" stroke="#0b0730" strokeWidth="3" />
      {[38, 30, 22].map((r) => <circle key={r} cx="60" cy="60" r={r} fill="none" stroke="#3a3650" strokeWidth="1.5" />)}
      <circle cx="60" cy="60" r="15" fill="#ff3d81" stroke="#0b0730" strokeWidth="3" /><circle cx="60" cy="60" r="3" fill="#0b0730" />
      <path d="M100 14 92 66 78 82" fill="none" stroke="url(#chromeG)" strokeWidth="6" strokeLinecap="round" /><circle cx="100" cy="14" r="7" {...S} />
    </>
  ),
  recipe: (
    <>
      <circle cx="60" cy="66" r="44" {...S} />
      <circle cx="60" cy="66" r="32" fill="#e4572e" stroke="#0b0730" strokeWidth="3" />
      {[[48, 58], [70, 60], [58, 78]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx="9" ry="7" fill="#fff" stroke="#0b0730" strokeWidth="2" /><circle cx={x} cy={y} r="3.5" fill="#f3b61f" /></g>)}
      {[48, 60, 72].map((x) => <path key={x} d={`M${x} 18c-5-5 5-8 0-14`} fill="none" stroke="#0b0730" strokeWidth="2.5" strokeLinecap="round" />)}
    </>
  ),
  game: (
    <>
      <rect x="14" y="22" width="44" height="58" rx="8" fill="#ff8fab" stroke="#0b0730" strokeWidth="3" transform="rotate(-10 36 51)" />
      <rect x="62" y="22" width="44" height="58" rx="8" {...S} transform="rotate(10 84 51)" />
      <path d="M84 36l4 8 9 1-6.5 6 1.6 9-8.1-4.4-8.1 4.4 1.6-9-6.5-6 9-1z" fill="#ffe156" stroke="#0b0730" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="38" y="70" width="44" height="40" rx="8" fill="#7ee8c4" stroke="#0b0730" strokeWidth="3" />
      <text x="60" y="98" textAnchor="middle" fontFamily="Unbounded" fontWeight="900" fontSize="20" fill="#0b0730">F</text>
    </>
  ),
  weather: (
    <>
      <circle cx="48" cy="46" r="22" fill="#ffd45c" stroke="#0b0730" strokeWidth="3" />
      <path d="M36 98a16 16 0 0 1-2-32 22 22 0 0 1 42-6 18 18 0 0 1 8 38z" {...S} />
      {[44, 60, 76].map((x) => <path key={x} d={`M${x} 104l-4 10`} stroke="#4f7cff" strokeWidth="4" strokeLinecap="round" />)}
    </>
  ),
  learn: (
    <>
      <rect x="18" y="20" width="84" height="84" rx="16" fill="#d7263d" stroke="#0b0730" strokeWidth="3" transform="rotate(-6 60 62)" />
      <rect x="18" y="20" width="84" height="84" rx="16" {...S} />
      <text x="60" y="84" textAnchor="middle" fontFamily="Noto Sans Georgian, sans-serif" fontWeight="800" fontSize="56" fill="#0b0730">ა</text>
      <circle cx="98" cy="24" r="12" fill="#f2b134" stroke="#0b0730" strokeWidth="3" /><path d="m92 24 4 4 7-8" fill="none" stroke="#0b0730" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  cinema: (
    <>
      <path d="M14 44h92v52a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="#1a0710" stroke="#0b0730" strokeWidth="3" />
      <path d="M14 44 20 22l88 0-2 22z" {...S} />
      {[30, 52, 74, 96].map((x) => <path key={x} d={`M${x - 8} 22l10 22`} stroke="#0b0730" strokeWidth="3" />)}
      <path d="M50 60v30l26-15z" fill="#e8b04a" stroke="#0b0730" strokeWidth="3" strokeLinejoin="round" />
    </>
  ),
}

export function ChromeDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <linearGradient id="chromeG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset=".42" stopColor="#c9d1f7" /><stop offset=".5" stopColor="#6c6f9e" /><stop offset=".56" stopColor="#f4f5ff" /><stop offset="1" stopColor="#9fb0ff" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function Card({ p, i }) {
  const ref = useRef(null)
  const [flip, setFlip] = useState(false)
  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
    ref.current.style.setProperty('--rx', `${(0.5 - y) * 18}deg`)
    ref.current.style.setProperty('--ry', `${(x - 0.5) * 22}deg`)
    ref.current.style.setProperty('--mx', `${x * 100}%`)
    ref.current.style.setProperty('--my', `${y * 100}%`)
  }
  const leave = () => { ref.current.style.setProperty('--rx', '0deg'); ref.current.style.setProperty('--ry', '0deg') }
  const toggle = () => setFlip((f) => !f)

  return (
    <div
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      className="card3d group mx-auto w-full max-w-[340px] [perspective:1000px]"
    >
      <div
        role="button"
        tabIndex={0}
        aria-pressed={flip}
        aria-label={`${p.title}, ${flip ? 'showing details' : 'flip for details'}`}
        onClick={toggle}
        onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle() } }}
        className="relative aspect-[5/7] cursor-pointer rounded-[22px] transition-transform duration-300 ease-out [transform-style:preserve-3d]"
        style={{ transform: `rotateX(var(--rx,0deg)) rotateY(calc(var(--ry,0deg) + ${flip ? 180 : 0}deg))` }}
      >
        {/* front */}
        <div className="absolute inset-0 overflow-hidden rounded-[22px] border-[3px] border-navy p-3 shadow-[8px_8px_0_#0b0730] [backface-visibility:hidden]" style={{ background: p.g }}>
          <div className="flex items-center justify-between pixel text-[13px] text-white [text-shadow:1px_1px_0_#0b0730]">
            <span>No.{String(i + 1).padStart(3, '0')}</span>
            <span className="flex items-center gap-1 rounded-full border-2 border-navy bg-white px-2 py-0.5 text-[11px] text-navy [text-shadow:none]">
              <Star className="size-3" fill="#ff2bd6" /> LIVE
            </span>
          </div>
          <div className="mt-2 grid aspect-square place-items-center rounded-xl border-[3px] border-navy bg-silver">
            <svg viewBox="0 0 120 120" className="w-[72%] transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3" aria-hidden="true">{ART[p.art]}</svg>
          </div>
          <div className="mt-3 rounded-xl border-[3px] border-navy bg-white px-3 py-2">
            <h3 className="font-display text-[19px] font-black leading-tight">{p.title}</h3>
            <p className="pixel text-[12px] text-navy/70">{p.kind} · {p.year}</p>
          </div>
          <p className="mt-2 flex items-center justify-center gap-1.5 pixel text-[12px] text-white [text-shadow:1px_1px_0_#0b0730]">
            <Icon name="flip" className="size-4" /> click to flip
          </p>
          {/* holographic shine that follows the pointer */}
          <div className="pointer-events-none absolute inset-0 opacity-0 mix-blend-color-dodge transition-opacity duration-300 group-hover:opacity-70" style={{ background: 'radial-gradient(circle at var(--mx,50%) var(--my,50%),rgba(255,255,255,.9),transparent 38%), repeating-linear-gradient(115deg,#ff2bd6 0 6%,#22e4ff 12%,#c8ff2e 18%,#7b2bff 24%)' }} />
        </div>

        {/* back */}
        <div className="absolute inset-0 flex flex-col overflow-hidden rounded-[22px] border-[3px] border-navy bg-navy p-5 text-white shadow-[8px_8px_0_#0b0730] [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <p className="pixel text-[12px] text-lime">No.{String(i + 1).padStart(3, '0')} · {p.kind} · {p.year}</p>
          <h3 className="mt-2 font-display text-[24px] font-black leading-tight">{p.title}</h3>
          <p className="mt-1 text-[13px] text-cyan">Style: {p.look}</p>
          <p className="mt-3 text-[15px] leading-relaxed text-white/85">{p.blurb}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {p.tags.map((t) => <span key={t} className="rounded-full border-2 border-cyan px-2.5 py-0.5 text-[13px] text-cyan">{t}</span>)}
          </div>
          <div className="mt-auto flex items-center justify-between gap-2 pt-4">
            {p.href
              ? <a href={p.href} target="_blank" rel="noopener" onClick={(e) => e.stopPropagation()} className="glossy !min-h-11 !px-4 !text-[13px]">Open live <Icon name="arrow" className="size-4" /></a>
              : <span className="pixel text-[12px] text-white/50">example project</span>}
            <span className="flex items-center gap-1 pixel text-[12px] text-white/60"><Icon name="flip" className="size-4" /> flip back</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Projects() {
  const gh = SOCIALS.find((s) => s.icon === 'github')
  return (
    <section id="projects" className="relative py-16 sm:py-24">
      <div className="wrap">
        <Reveal className="mb-12 text-center">
          <h2 className="chrome font-display text-[clamp(48px,10vw,128px)] font-black leading-[0.9] tracking-[-0.03em]">PROJECTS</h2>
          <p className="mt-4 inline-block rounded-full border-2 border-navy bg-white px-4 py-2 pixel text-[13px]">{PROJECTS.length} live projects, {PROJECTS.length} different styles · click a card to flip</p>
        </Reveal>
        <div className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[11vw] pb-8 pt-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-12 sm:overflow-visible sm:p-0 lg:grid-cols-3 lg:[&>*:last-child:nth-child(3n+1)]:col-start-2">
          {PROJECTS.map((p, i) => (
            <Reveal key={p.title} delay={(i % 3) * 90} className="w-[78vw] shrink-0 snap-center sm:w-auto"><Card p={p} i={i} /></Reveal>
          ))}
        </div>
        <p className="mt-1 text-center pixel text-[12px] text-white/70 sm:hidden">swipe for more · {PROJECTS.length} cards</p>
        <Reveal className="mt-14 text-center">
          <a href={gh.href} target="_blank" rel="noopener" className="glossy !min-h-14 !px-8 !text-[16px]" style={{ '--g': 'var(--color-cyan)' }}>
            <Icon name="github" className="size-5" /> More on github.com/nuza15
          </a>
        </Reveal>
      </div>
    </section>
  )
}
