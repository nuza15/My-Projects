import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { LETTERS, toGeorgian } from './letters'
import Reveal from './Reveal'
import { PORTFOLIO_URL } from './config'

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* ignore */ } }
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
const today = () => new Date().toISOString().slice(0, 10)
const ROUND = 10

/* ---------- sound and confetti ---------- */
let actx
function tone(freqs, len = 0.1, type = 'triangle', vol = 0.12) {
  try {
    actx ||= new AudioContext()
    freqs.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * len * 0.8
      o.type = type; o.frequency.value = f
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len * 1.8)
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + len * 2)
    })
  } catch { /* no audio */ }
}
function confetti() {
  if (reduce()) return
  const glyphs = ['ა', 'ბ', 'გ', 'დ', 'მ', 'ნ', 'ს', 'ქ']
  const colors = ['#d7263d', '#f2b134', '#1f8a8a', '#6c3c8e']
  for (let i = 0; i < 46; i++) {
    const d = document.createElement('span')
    d.textContent = i % 2 ? glyphs[i % glyphs.length] : ''
    Object.assign(d.style, {
      position: 'fixed', left: `${Math.random() * 100}vw`, top: '-30px', zIndex: 90, pointerEvents: 'none', fontFamily: 'Noto Sans Georgian', fontWeight: 800,
      fontSize: `${16 + Math.random() * 18}px`, color: colors[i % 4], width: i % 2 ? 'auto' : '10px', height: i % 2 ? 'auto' : '10px', background: i % 2 ? 'none' : colors[i % 4], borderRadius: '3px',
    })
    document.body.appendChild(d)
    d.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${(Math.random() - 0.5) * 260}px, ${innerHeight + 60}px) rotate(${Math.random() * 720}deg)` }],
      { duration: 2000 + Math.random() * 1500, easing: 'cubic-bezier(.2,.6,.4,1)', delay: Math.random() * 300 }).onfinish = () => d.remove()
  }
}

/* ---------- pieces ---------- */
function Stat({ label, value, tone: cls }) {
  return (
    <span className="flex items-center gap-1.5 rounded-full border-2 border-ink/10 bg-card px-3 py-1.5 text-sm font-bold">
      <span className={`size-2.5 rounded-full ${cls}`} aria-hidden="true" />
      <span key={value} className="animate-[pop_.35s_ease-out] tabular-nums">{value}</span>
      <span className="hidden font-medium text-mute sm:inline">{label}</span>
    </span>
  )
}

function Ring({ value, max, size = 64 }) {
  const r = 26, C = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 64 64" style={{ width: size, height: size }} className="-rotate-90" aria-hidden="true">
      <circle cx="32" cy="32" r={r} fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="7" />
      <circle cx="32" cy="32" r={r} fill="none" stroke="var(--color-red)" strokeWidth="7" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - value / max)} className="transition-[stroke-dashoffset] duration-700" />
    </svg>
  )
}

// Big letter that cycles through the alphabet in the hero.
function HeroLetter() {
  const [i, setI] = useState(0)
  useEffect(() => { const t = setInterval(() => setI((n) => (n + 1) % LETTERS.length), 1800); return () => clearInterval(t) }, [])
  const L = LETTERS[i]
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[420px]">
      <div className="absolute inset-0 rotate-3 rounded-[40px] bg-gold" />
      <div className="absolute inset-0 -rotate-2 rounded-[40px] bg-red" />
      <div className="absolute inset-0 grid place-items-center rounded-[40px] border-4 border-ink bg-card shadow-[10px_10px_0_var(--color-ink)]">
        <span key={i} className="animate-[pop-in_.5s_cubic-bezier(.2,.9,.3,1.3)_both] font-geo text-[clamp(150px,26vw,260px)] font-extrabold leading-none text-ink">{L.g}</span>
        <span key={'s' + i} className="absolute bottom-6 left-1/2 -translate-x-1/2 animate-[fade-up_.5s_.1s_both] whitespace-nowrap rounded-full bg-ink px-4 py-1.5 text-sm font-bold text-paper">“{L.lat}” as in {L.rom}</span>
        <span className="absolute left-6 top-5 font-serif text-lg text-mute">{String(i + 1).padStart(2, '0')} / 33</span>
      </div>
    </div>
  )
}

/* ---------- letter detail sheet ---------- */
function Detail({ L, learned, onToggle, onClose, onNav }) {
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') onNav(1); if (e.key === 'ArrowLeft') onNav(-1) }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [onClose, onNav])
  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-ink/50 backdrop-blur-sm sm:place-items-center sm:p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={`Letter ${L.lat}`} onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[720px] animate-[pop-in_.4s_cubic-bezier(.2,.9,.3,1.2)_both] overflow-hidden rounded-t-[32px] border-4 border-ink bg-card sm:rounded-[32px]">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-full border-2 border-ink bg-paper text-xl font-bold hover:bg-ink hover:text-paper">×</button>
        <div className="grid sm:grid-cols-[1fr_1.1fr]">
          <div className="relative grid place-items-center bg-red p-8 text-paper">
            <span key={L.g} className="animate-[pop-in_.45s_cubic-bezier(.2,.9,.3,1.3)_both] font-geo text-[150px] font-extrabold leading-none">{L.g}</span>
            <span className="mt-2 rounded-full bg-paper px-4 py-1 font-bold text-red">“{L.lat}”</span>
            {learned && <span className="absolute left-5 top-5 animate-[stamp_.5s_both] rounded-lg border-[3px] border-gold px-2 py-0.5 text-sm font-extrabold uppercase tracking-wider text-gold">Learned</span>}
          </div>
          <div className="p-6 sm:p-8">
            <p className="text-sm font-bold uppercase tracking-[.16em] text-mute">Letter {L.i + 1} of 33</p>
            <p className="mt-2 font-serif text-3xl">Sounds like {L.tip}.</p>
            <div className="mt-6 rounded-2xl bg-paper p-4">
              <p className="text-sm font-bold text-mute">Example</p>
              <p className="mt-1 font-geo text-4xl font-semibold">
                {[...L.word].map((c, k) => <span key={k} className={c === L.g ? 'text-red' : ''}>{c}</span>)}
              </p>
              <p className="mt-1"><b>{L.rom}</b> <span className="text-mute">· {L.mean}</span></p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <button type="button" onClick={onToggle} className={`btn border-2 border-ink ${learned ? 'bg-gold' : 'bg-card'}`}>{learned ? 'Learned' : 'Mark as learned'}</button>
              <span className="ml-auto flex gap-2">
                <button type="button" onClick={() => onNav(-1)} aria-label="Previous letter" className="btn w-12 border-2 border-ink !px-0">‹</button>
                <button type="button" onClick={() => onNav(1)} aria-label="Next letter" className="btn w-12 border-2 border-ink bg-ink !px-0 text-paper">›</button>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------- quiz ---------- */
function makeRound(mode) {
  return shuffle(LETTERS).slice(0, ROUND).map((L) => {
    const others = shuffle(LETTERS.filter((x) => x !== L)).slice(0, 3)
    return { L, options: shuffle([L, ...others]), mode: mode === 'mix' ? (Math.random() < 0.5 ? 'read' : 'find') : mode }
  })
}

function Quiz({ onCorrect, onXp, sound }) {
  const [mode, setMode] = useState('read') // read: letter -> sound, find: sound -> letter, mix
  const [round, setRound] = useState(() => makeRound('read'))
  const [n, setN] = useState(0)
  const [picked, setPicked] = useState(null)
  const [hearts, setHearts] = useState(3)
  const [combo, setCombo] = useState(0)
  const [score, setScore] = useState(0)
  const [misses, setMisses] = useState([])
  const [gain, setGain] = useState(null)
  const [over, setOver] = useState(false)
  const q = round[n]

  const restart = (m = mode) => { setMode(m); setRound(makeRound(m)); setN(0); setPicked(null); setHearts(3); setCombo(0); setScore(0); setMisses([]); setOver(false) }

  const answer = (opt) => {
    if (picked) return
    setPicked(opt)
    const ok = opt === q.L
    if (ok) {
      const pts = 10 + combo * 5
      setScore((s) => s + pts); setCombo((c) => c + 1); setGain({ id: Date.now(), pts }); onXp(pts); onCorrect(q.L.i)
      if (sound) tone([660, 990])
    } else {
      setCombo(0); setHearts((h) => h - 1); setMisses((m) => [...m, q.L])
      if (sound) tone([300, 200], 0.12, 'sawtooth', 0.06)
    }
  }
  const next = useCallback(() => {
    if (!picked) return
    const dead = hearts <= 0
    if (n + 1 >= round.length || dead) { setOver(true); if (!dead) { confetti(); if (sound) tone([523, 659, 784, 1047], 0.12) } return }
    setN((x) => x + 1); setPicked(null)
  }, [picked, hearts, n, round.length, sound])

  useEffect(() => {
    const k = (e) => {
      if (over || e.target.closest('input')) return
      if (['1', '2', '3', '4'].includes(e.key) && q) answer(q.options[+e.key - 1])
      if (e.key === 'Enter') next()
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  })

  if (over) {
    const correct = n + 1 - misses.length
    const stars = hearts <= 0 ? 0 : misses.length === 0 ? 3 : misses.length <= 2 ? 2 : 1
    return (
      <div className="animate-[pop-in_.5s_both] text-center">
        <div className="flex justify-center gap-2">
          {[1, 2, 3].map((s) => <svg key={s} viewBox="0 0 24 24" className="size-12 animate-[pop-in_.5s_both]" style={{ animationDelay: `${s * 0.15}s` }} aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2 6.4 20.2l1.1-6.3L2.9 9.5l6.3-.9z" fill={s <= stars ? '#f2b134' : '#e8e2d6'} stroke="#1c1b2e" strokeWidth="1.5" strokeLinejoin="round" /></svg>)}
        </div>
        <p className="mt-3 font-serif text-4xl">{hearts <= 0 ? 'Out of hearts!' : stars === 3 ? 'Perfect round!' : 'Round complete!'}</p>
        <p className="mt-2 text-mute">{correct} of {n + 1} right · {score} XP earned</p>
        {!!misses.length && (
          <div className="mx-auto mt-6 max-w-[460px] rounded-2xl bg-paper p-4 text-left">
            <p className="text-sm font-bold text-mute">Review these</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {misses.map((L) => <li key={L.i} className="flex items-center gap-2 rounded-xl border-2 border-ink/10 bg-card px-3 py-1.5"><span className="font-geo text-2xl font-bold">{L.g}</span><span className="font-bold text-red">{L.lat}</span></li>)}
            </ul>
          </div>
        )}
        <button type="button" onClick={() => restart()} className="btn mt-6 bg-red text-paper shadow-[0_6px_0_#8f1526]">Play again</button>
      </div>
    )
  }

  const isRead = q.mode === 'read'
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-2xl bg-paper p-1" role="group" aria-label="Quiz type">
          {[['read', 'Read it'], ['find', 'Find it'], ['mix', 'Mix']].map(([m, label]) => (
            <button key={m} type="button" onClick={() => restart(m)} aria-pressed={mode === m} className={`rounded-xl px-3 py-1.5 text-sm font-bold transition-colors ${mode === m ? 'bg-ink text-paper' : 'text-mute hover:text-ink'}`}>{label}</button>
          ))}
        </div>
        <span className="ml-auto flex items-center gap-1" aria-label={`${hearts} hearts left`}>
          {[0, 1, 2].map((h) => <svg key={h} viewBox="0 0 24 24" className={`size-6 transition-all duration-300 ${h < hearts ? 'scale-100' : 'scale-75 opacity-25 grayscale'}`} aria-hidden="true"><path d="M12 20.5s-8-4.9-8-10.9A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.6c0 6-8 10.9-8 10.9z" fill="#d7263d" /></svg>)}
        </span>
      </div>
      <div className="mt-4 h-3 overflow-hidden rounded-full bg-paper"><div className="h-full rounded-full bg-teal transition-[width] duration-500" style={{ width: `${((n + (picked ? 1 : 0)) / ROUND) * 100}%` }} /></div>

      <div className="relative mt-6 text-center">
        <p className="text-sm font-bold uppercase tracking-[.16em] text-mute">{isRead ? 'What sound does this letter make?' : 'Which letter makes this sound?'}</p>
        <div key={n} className={`mx-auto mt-3 grid size-40 place-items-center rounded-[28px] border-4 border-ink bg-paper shadow-[6px_6px_0_var(--color-ink)] ${picked && picked !== q.L ? 'animate-[shake_.45s]' : 'animate-[pop-in_.4s_both]'}`}>
          {isRead ? <span className="font-geo text-8xl font-extrabold">{q.L.g}</span> : <span className="font-serif text-6xl">“{q.L.lat}”</span>}
        </div>
        {gain && <span key={gain.id} className="pointer-events-none absolute left-[calc(50%+96px)] top-12 animate-[xp_.9s_ease-out_both] rounded-full bg-gold px-3 py-1 text-sm font-extrabold">+{gain.pts} XP</span>}
        {combo > 1 && <p key={combo} className="mt-3 animate-[pop_.35s] text-sm font-extrabold text-plum">Combo x{combo}</p>}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {q.options.map((o, k) => {
          const right = picked && o === q.L, wrong = picked === o && o !== q.L
          return (
            <button key={o.i} type="button" onClick={() => answer(o)} disabled={!!picked && !right && !wrong}
              className={`relative min-h-16 rounded-2xl border-2 px-4 text-left font-bold transition-all duration-200 ${right ? 'border-teal bg-teal text-paper shadow-[0_5px_0_#145f5f]' : wrong ? 'animate-[shake_.4s] border-red bg-red text-paper' : 'border-ink/15 bg-card shadow-[0_5px_0_rgb(28_27_46/.12)] hover:-translate-y-0.5 hover:border-ink'}`}>
              <span className={`absolute left-3 top-2 text-[11px] ${right || wrong ? 'text-paper/70' : 'text-mute'}`}>{k + 1}</span>
              <span className={`block text-center ${isRead ? 'font-serif text-2xl' : 'font-geo text-4xl'}`}>{isRead ? o.lat : o.g}</span>
            </button>
          )
        })}
      </div>

      <div className="mt-5 flex min-h-14 items-center justify-between gap-3">
        <p className="text-sm text-mute" aria-live="polite">
          {picked ? (picked === q.L ? <span className="font-bold text-teal">Correct! {q.L.g} is “{q.L.lat}” as in {q.L.rom} ({q.L.mean}).</span> : <span className="font-bold text-red">It was {q.L.g}, “{q.L.lat}”, {q.L.tip}.</span>) : `Question ${n + 1} of ${ROUND} · keys 1 to 4 work too`}
        </p>
        <button type="button" onClick={next} disabled={!picked} className="btn shrink-0 bg-ink text-paper">{n + 1 >= ROUND || hearts <= 0 ? 'Finish' : 'Next'}</button>
      </div>
    </div>
  )
}

/* ---------- app ---------- */
export default function App() {
  const [learned, setLearned] = useState(() => load('anbani-learned', []))
  const [hits, setHits] = useState(() => load('anbani-hits', {}))
  const [xp, setXp] = useState(() => load('anbani-xp', 0))
  const [streak, setStreak] = useState(() => load('anbani-streak', { days: 0, last: null }))
  const [sound, setSound] = useState(() => load('anbani-sound', true))
  const [open, setOpen] = useState(null)
  const [filter, setFilter] = useState('all')
  const [name, setName] = useState('Nutsa')

  useEffect(() => save('anbani-learned', learned), [learned])
  useEffect(() => save('anbani-hits', hits), [hits])
  useEffect(() => save('anbani-xp', xp), [xp])
  useEffect(() => save('anbani-streak', streak), [streak])
  useEffect(() => save('anbani-sound', sound), [sound])

  const bumpStreak = () => setStreak((s) => {
    const t = today()
    if (s.last === t) return s
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10)
    return { days: s.last === y ? s.days + 1 : 1, last: t }
  })
  const toggle = (i) => setLearned((l) => (l.includes(i) ? l.filter((x) => x !== i) : [...l, i]))
  const correct = (i) => {
    bumpStreak()
    setHits((h) => {
      const n = (h[i] || 0) + 1
      if (n >= 2) setLearned((l) => (l.includes(i) ? l : [...l, i]))
      return { ...h, [i]: n }
    })
  }
  const nav = useCallback((d) => setOpen((o) => (o + d + 33) % 33), [])
  const close = useCallback(() => setOpen(null), [])
  const shown = LETTERS.filter((L) => filter === 'all' || (filter === 'learned' ? learned.includes(L.i) : !learned.includes(L.i)))
  const geo = useMemo(() => toGeorgian(name), [name])
  const level = Math.floor(xp / 200) + 1

  return (
    <div className="relative min-h-dvh overflow-hidden">
      {/* drifting letters */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[900px] overflow-hidden" aria-hidden="true">
        {['ქ', 'ა', 'რ', 'თ', 'უ', 'ლ', 'ი'].map((c, i) => (
          <span key={i} className="absolute font-geo font-extrabold text-ink/[.05] animate-[float_7s_ease-in-out_infinite]"
            style={{ left: `${(i * 15 + 3) % 95}%`, top: `${(i * 37) % 80}%`, fontSize: `${90 + (i % 3) * 50}px`, '--r': `${(i % 2 ? -1 : 1) * 10}deg`, animationDelay: `${i * 0.7}s` }}>{c}</span>
        ))}
      </div>

      <header className="relative z-10 mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <a href="#" className="flex items-center gap-2.5" aria-label="Anbani home">
          <span className="grid size-11 -rotate-6 place-items-center rounded-2xl border-[3px] border-ink bg-red font-geo text-2xl font-extrabold text-paper shadow-[3px_3px_0_var(--color-ink)] transition-transform hover:rotate-6">ა</span>
          <span className="font-serif text-2xl">Anbani</span>
        </a>
        <div className="flex items-center gap-2">
          <Stat label="XP" value={xp} tone="bg-gold" />
          <Stat label="day streak" value={streak.days} tone="bg-red" />
          <Stat label="learned" value={`${learned.length}/33`} tone="bg-teal" />
          <button type="button" onClick={() => setSound((s) => !s)} aria-pressed={sound} aria-label={sound ? 'Sound on' : 'Sound off'} className="grid size-10 place-items-center rounded-full border-2 border-ink/10 bg-card hover:border-ink">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" />{sound ? <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /> : <path d="M16 10l4 4m0-4-4 4" />}</svg>
          </button>
        </div>
      </header>

      {/* hero */}
      <section className="relative z-10 mx-auto grid max-w-[1180px] items-center gap-10 px-4 pb-16 pt-8 sm:px-6 md:grid-cols-[1.15fr_1fr] md:pt-14">
        <div>
          <p className="inline-flex animate-[fade-up_.6s_both] items-center gap-2 rounded-full bg-ink px-3 py-1 text-sm font-bold text-paper"><span className="size-2 rounded-full bg-gold" /> 33 letters · no capitals · one sound each</p>
          <h1 className="mt-5 animate-[fade-up_.7s_.08s_both] font-serif text-[clamp(44px,6.2vw,84px)] leading-[.98]">
            Read <span className="relative inline-block text-red">Georgian<svg viewBox="0 0 300 24" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-4 w-full" aria-hidden="true"><path d="M3 15C80 4 220 4 297 13" fill="none" stroke="var(--color-gold)" strokeWidth="7" strokeLinecap="round" pathLength="1" strokeDasharray="1" className="animate-[ink_1s_.6s_ease-out_both]" /></svg></span> in an afternoon.
          </h1>
          <p className="mt-6 max-w-[520px] animate-[fade-up_.7s_.16s_both] text-lg text-mute">Flip through every letter, hear how it sounds, then lock it in with quick quizzes. Earn XP, keep a streak and write your own name in ქართული.</p>
          <div className="mt-8 flex animate-[fade-up_.7s_.24s_both] flex-wrap gap-3">
            <a href="#practice" className="btn bg-red text-paper shadow-[0_6px_0_#8f1526] hover:shadow-[0_8px_0_#8f1526]">Start practising</a>
            <a href="#letters" className="btn border-2 border-ink bg-card">Browse the letters</a>
          </div>
          <div className="mt-10 flex animate-[fade-up_.7s_.32s_both] items-center gap-4">
            <div className="relative grid place-items-center"><Ring value={learned.length} max={33} /><span className="absolute text-sm font-extrabold">{Math.round((learned.length / 33) * 100)}%</span></div>
            <div><p className="font-bold">Level {level} reader</p><p className="text-sm text-mute">{200 - (xp % 200)} XP to level {level + 1}</p></div>
          </div>
        </div>
        <HeroLetter />
      </section>

      {/* name writer */}
      <Reveal as="section" className="relative z-10 mx-auto max-w-[1180px] px-4 sm:px-6">
        <div className="overflow-hidden rounded-[32px] border-4 border-ink bg-ink p-6 text-paper shadow-[10px_10px_0_var(--color-red)] sm:p-10">
          <div className="grid items-center gap-6 md:grid-cols-[.9fr_1.1fr]">
            <div>
              <p className="text-sm font-bold uppercase tracking-[.16em] text-gold">Try it</p>
              <h2 className="mt-2 font-serif text-4xl sm:text-5xl">Write your name in Georgian</h2>
              <label className="mt-6 flex items-center gap-2 rounded-2xl bg-paper/10 px-4 py-3 ring-2 ring-paper/20 focus-within:ring-gold">
                <input value={name} onChange={(e) => setName(e.target.value.slice(0, 24))} placeholder="Type your name" aria-label="Your name in Latin letters" className="w-full bg-transparent text-xl font-bold outline-none placeholder:text-paper/40" />
              </label>
              <p className="mt-3 text-sm text-paper/60">Georgian has no capital letters, and every letter is said the same way every time.</p>
            </div>
            <div className="min-h-32 rounded-3xl bg-paper/5 p-5 ring-1 ring-paper/10" aria-live="polite">
              <p className="flex flex-wrap gap-x-1 gap-y-2 font-geo text-[clamp(44px,7vw,80px)] font-extrabold leading-none">
                {[...geo].map((c, k) => {
                  const L = LETTERS.find((x) => x.g === c)
                  return (
                    <button key={`${k}${c}`} type="button" disabled={!L} onClick={() => L && setOpen(L.i)} title={L ? `“${L.lat}”` : undefined}
                      className="animate-[pop-in_.35s_cubic-bezier(.2,.9,.3,1.4)_both] rounded-xl px-1 transition-colors enabled:hover:bg-gold enabled:hover:text-ink" style={{ animationDelay: `${k * 50}ms` }}>
                      {c === ' ' ? '\u00a0' : c}
                    </button>
                  )
                })}
              </p>
              {geo.trim() && <p className="mt-3 text-sm text-paper/60">Tap a letter to learn it.</p>}
            </div>
          </div>
        </div>
      </Reveal>

      {/* letters */}
      <section id="letters" className="relative z-10 mx-auto max-w-[1180px] scroll-mt-6 px-4 py-20 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Reveal><h2 className="font-serif text-5xl">The alphabet</h2><p className="mt-2 text-mute">Tap any letter for its sound, a tip and an example word.</p></Reveal>
          <div className="flex rounded-2xl border-2 border-ink/10 bg-card p-1" role="group" aria-label="Show">
            {[['all', 'All 33'], ['todo', 'To learn'], ['learned', 'Learned']].map(([f, label]) => (
              <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f} className={`rounded-xl px-3 py-1.5 text-sm font-bold transition-colors ${filter === f ? 'bg-red text-paper' : 'text-mute hover:text-ink'}`}>{label}</button>
            ))}
          </div>
        </div>
        <ul className="mt-8 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-7">
          {shown.map((L, k) => {
            const on = learned.includes(L.i)
            return (
              <Reveal as="li" key={L.i} delay={(k % 7) * 40}>
                <button type="button" onClick={() => setOpen(L.i)} aria-label={`${L.g}, sounds like ${L.lat}${on ? ', learned' : ''}`}
                  className={`group relative grid aspect-[4/5] w-full place-items-center rounded-2xl border-2 transition-all duration-300 hover:-translate-y-1 hover:rotate-[-2deg] ${on ? 'border-ink bg-gold shadow-[4px_4px_0_var(--color-ink)]' : 'border-ink/15 bg-card hover:border-ink hover:shadow-[4px_4px_0_var(--color-ink)]'}`}>
                  <span className="absolute left-2.5 top-2 text-[11px] font-bold text-mute">{L.i + 1}</span>
                  {on && <svg viewBox="0 0 24 24" className="absolute right-2 top-2 size-5" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#1c1b2e" /><path d="m7.5 12.5 3 3 6-6.5" fill="none" stroke="#fff7ea" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                  <span className="font-geo text-[clamp(40px,7vw,56px)] font-extrabold leading-none transition-transform duration-300 group-hover:scale-110">{L.g}</span>
                  <span className="pb-2 font-serif text-lg text-mute group-hover:text-ink">{L.lat}</span>
                </button>
              </Reveal>
            )
          })}
        </ul>
        {!shown.length && <p className="mt-8 rounded-2xl border-2 border-dashed border-ink/20 p-10 text-center text-mute">{filter === 'learned' ? 'No letters learned yet. Answer a letter right twice in practice, or mark it yourself.' : 'You know them all. Amazing!'}</p>}
      </section>

      {/* practice */}
      <section id="practice" className="relative z-10 mx-auto max-w-[1180px] scroll-mt-6 px-4 pb-20 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
          <Reveal>
            <h2 className="font-serif text-5xl">Practice</h2>
            <p className="mt-3 text-lg text-mute">Ten quick questions a round. Get a letter right twice and it counts as learned. Combos earn bonus XP, and three wrong answers end the round.</p>
            <ul className="mt-6 grid gap-3">
              {[['Read it', 'See a letter, pick its sound.'], ['Find it', 'Hear the sound, find the letter.'], ['Mix', 'A bit of both, to keep you sharp.']].map(([t, d], i) => (
                <li key={t} className="flex items-start gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-sm font-bold text-paper">{i + 1}</span><span><b>{t}</b> <span className="text-mute">{d}</span></span></li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={100} className="rounded-[32px] border-4 border-ink bg-card p-5 shadow-[10px_10px_0_var(--color-teal)] sm:p-8">
            <Quiz sound={sound} onCorrect={correct} onXp={(n) => setXp((x) => x + n)} />
          </Reveal>
        </div>
      </section>

      <footer className="relative z-10 border-t-4 border-ink bg-ink text-paper">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6">
          <p className="max-w-[640px] text-sm text-paper/75">Anbani is a demo learning app built with React and Tailwind CSS by Nutsa Razmadze, who reads Georgian natively. Your progress stays in this browser.</p>
          <a href={PORTFOLIO_URL} className="btn bg-gold text-ink">← Built by Nutsa · Portfolio</a>
        </div>
      </footer>

      {open !== null && <Detail L={LETTERS[open]} learned={learned.includes(open)} onToggle={() => toggle(open)} onClose={close} onNav={nav} />}
    </div>
  )
}
