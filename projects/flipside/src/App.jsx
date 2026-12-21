import { useCallback, useEffect, useRef, useState } from 'react'
import { PORTFOLIO_URL } from './config'

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* ignore */ } }
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------- 12 card faces, drawn in a 48x48 box ---------- */
const S = { stroke: '#161616', strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' }
const FACES = [
  { id: 'star', bg: 'bg-lemon', svg: <path d="M24 6l5.4 11.4 12.6 1.6-9.2 8.7 2.3 12.5L24 34.1l-11.1 6.1 2.3-12.5L6 19l12.6-1.6z" fill="#ff8fab" {...S} /> },
  { id: 'heart', bg: 'bg-sky', svg: <path d="M24 40S7 30 7 18.5A8.5 8.5 0 0 1 24 13a8.5 8.5 0 0 1 17 5.5C41 30 24 40 24 40z" fill="#ff5c8a" {...S} /> },
  { id: 'moon', bg: 'bg-grape', svg: <path d="M31 8a17 17 0 1 0 10 25A14 14 0 0 1 31 8z" fill="#ffe156" {...S} /> },
  { id: 'bolt', bg: 'bg-gum', svg: <path d="M27 5 11 27h12l-3 16 17-23H25z" fill="#ffe156" {...S} /> },
  { id: 'drop', bg: 'bg-mint', svg: <path d="M24 6s13 15 13 24a13 13 0 0 1-26 0c0-9 13-24 13-24z" fill="#8ecbff" {...S} /> },
  { id: 'leaf', bg: 'bg-coral', svg: <g><path d="M9 39C9 18 22 8 40 8c0 20-11 31-31 31z" fill="#7ee8c4" {...S} /><path d="M9 39 30 18" fill="none" {...S} /></g> },
  { id: 'cloud', bg: 'bg-lemon', svg: <path d="M14 36a8 8 0 0 1-1-16 11 11 0 0 1 21-3 9.5 9.5 0 0 1 2 19z" fill="#fff" {...S} /> },
  { id: 'diamond', bg: 'bg-mint', svg: <g><path d="M10 18 17 9h14l7 9-14 21z" fill="#b388ff" {...S} /><path d="M10 18h28M20 9l4 9 4-9M24 18v21" fill="none" {...S} strokeWidth="2" /></g> },
  { id: 'flower', bg: 'bg-sky', svg: <g>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx="24" cy="13" r="7" fill="#ff9e6d" {...S} transform={`rotate(${a} 24 24)`} />)}<circle cx="24" cy="24" r="6" fill="#ffe156" {...S} /></g> },
  { id: 'note', bg: 'bg-coral', svg: <g><path d="M19 34V10l18-4v24" fill="none" {...S} strokeWidth="3.5" /><ellipse cx="14" cy="35" rx="6" ry="5" fill="#161616" /><ellipse cx="32" cy="31" rx="6" ry="5" fill="#161616" /></g> },
  { id: 'crown', bg: 'bg-gum', svg: <g><path d="M8 34 6 14l10 9 8-13 8 13 10-9-2 20z" fill="#ffe156" {...S} /><path d="M8 40h32" {...S} fill="none" /></g> },
  { id: 'cherry', bg: 'bg-grape', svg: <g><path d="M15 30c3-10 7-18 15-22M33 30c-1-8-1-15-3-22M30 8c4 0 8 2 10 5" fill="none" {...S} /><circle cx="14" cy="34" r="7" fill="#ff5c8a" {...S} /><circle cx="33" cy="34" r="7" fill="#ff5c8a" {...S} /></g> },
]

const LEVELS = [
  { id: 'easy', label: 'Easy', pairs: 6, cols: 'grid-cols-3 sm:grid-cols-4' },
  { id: 'medium', label: 'Medium', pairs: 8, cols: 'grid-cols-4' },
  { id: 'hard', label: 'Hard', pairs: 12, cols: 'grid-cols-4 sm:grid-cols-6' },
]

function shuffle(a) {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] }
  return b
}
const makeDeck = (pairs) => shuffle(shuffle(FACES).slice(0, pairs).flatMap((f) => [{ key: f.id + 'a', f }, { key: f.id + 'b', f }]))
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/* ---------- sounds ---------- */
let actx
function blip(freqs, type = 'square', len = 0.09, vol = 0.07) {
  try {
    actx ||= new AudioContext()
    freqs.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * len
      o.type = type; o.frequency.value = f
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len * 1.6)
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + len * 1.7)
    })
  } catch { /* no audio */ }
}

/* ---------- confetti made of shapes ---------- */
function confetti(n = 70) {
  if (reduce()) return
  const colors = ['#ff8fab', '#ffe156', '#7ee8c4', '#8ecbff', '#b388ff', '#ff9e6d']
  for (let i = 0; i < n; i++) {
    const d = document.createElement('span')
    const size = 8 + Math.random() * 12
    Object.assign(d.style, {
      position: 'fixed', left: `${Math.random() * 100}vw`, top: '-24px', width: `${size}px`, height: `${size}px`, zIndex: 80, pointerEvents: 'none',
      background: colors[i % colors.length], border: '2.5px solid #161616', borderRadius: i % 3 === 0 ? '50%' : i % 3 === 1 ? '3px' : '0',
      clipPath: i % 3 === 2 ? 'polygon(50% 0, 100% 100%, 0 100%)' : 'none',
    })
    document.body.appendChild(d)
    const dx = (Math.random() - 0.5) * 300
    d.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${dx}px, ${innerHeight + 60}px) rotate(${Math.random() * 900}deg)` }],
      { duration: 1800 + Math.random() * 1600, easing: 'cubic-bezier(.2,.6,.4,1)', delay: Math.random() * 400 }).onfinish = () => d.remove()
  }
}

function Card({ c, i, open, matched, wrong, onFlip, disabled, dealt }) {
  return (
    <div className={`card3d aspect-[3/4] ${dealt ? 'animate-[deal_.5s_cubic-bezier(.2,.9,.3,1.2)_both]' : ''}`} style={{ animationDelay: `${i * 35}ms` }}>
      <button type="button" onClick={onFlip} disabled={disabled || open || matched} aria-label={open || matched ? c.f.id : `Card ${i + 1}, face down`}
        className={`group relative block size-full ${wrong ? 'animate-[shake_.45s_ease-in-out]' : ''} ${matched ? 'animate-[matched_.5s_ease-out]' : ''} disabled:cursor-default`}>
        <span className="card-inner relative block size-full" style={{ transform: open || matched ? 'rotateY(180deg)' : 'none' }}>
          {/* back */}
          <span className="card-face chunky absolute inset-0 grid place-items-center overflow-hidden rounded-2xl bg-white transition-transform duration-200 group-hover:-rotate-2 group-enabled:group-hover:-translate-y-1">
            <span className="absolute inset-0 opacity-90 [background:repeating-linear-gradient(-45deg,#ff8fab_0_10px,#ffe156_10px_20px,#7ee8c4_20px_30px,#8ecbff_30px_40px)]" />
            <span className="relative grid size-[46%] place-items-center rounded-full border-[3px] border-ink bg-white text-[clamp(16px,3vw,26px)] font-extrabold">F</span>
          </span>
          {/* front */}
          <span className={`card-face chunky absolute inset-0 grid place-items-center rounded-2xl ${c.f.bg} [transform:rotateY(180deg)] ${matched ? 'opacity-90' : ''}`}>
            <svg viewBox="0 0 48 48" className="w-[62%]" aria-hidden="true">{c.f.svg}</svg>
            {matched && <span className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full border-2 border-ink bg-white text-xs font-black">✓</span>}
          </span>
        </span>
      </button>
    </div>
  )
}

export default function App() {
  const [level, setLevel] = useState(() => load('flip-level', 'medium'))
  const L = LEVELS.find((l) => l.id === level) ?? LEVELS[1]
  const [deck, setDeck] = useState(() => makeDeck(L.pairs))
  const [open, setOpen] = useState([])
  const [matched, setMatched] = useState([])
  const [wrong, setWrong] = useState([])
  const [moves, setMoves] = useState(0)
  const [secs, setSecs] = useState(0)
  const [running, setRunning] = useState(false)
  const [combo, setCombo] = useState(0)
  const [score, setScore] = useState(0)
  const [peekUsed, setPeekUsed] = useState(false)
  const [peeking, setPeeking] = useState(false)
  const [sound, setSound] = useState(() => load('flip-sound', true))
  const [best, setBest] = useState(() => load('flip-best', {}))
  const [won, setWon] = useState(null)
  const [round, setRound] = useState(0)
  const [pops, setPops] = useState([])
  const lock = useRef(false)

  const sfx = useCallback((...a) => { if (sound) blip(...a) }, [sound])
  useEffect(() => save('flip-sound', sound), [sound])
  useEffect(() => save('flip-level', level), [level])

  const reset = useCallback((lvl = level) => {
    const l = LEVELS.find((x) => x.id === lvl)
    setDeck(makeDeck(l.pairs)); setOpen([]); setMatched([]); setWrong([]); setMoves(0); setSecs(0)
    setRunning(false); setCombo(0); setScore(0); setPeekUsed(false); setPeeking(false); setWon(null); setRound((r) => r + 1)
    lock.current = false
  }, [level])

  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setSecs((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [running])

  const flip = (i) => {
    if (lock.current || open.includes(i) || matched.includes(i)) return
    if (!running && !won) setRunning(true)
    sfx([520], 'triangle', 0.05, 0.08)
    const next = [...open, i]
    setOpen(next)
    if (next.length < 2) return
    setMoves((m) => m + 1)
    const [a, b] = next
    if (deck[a].f.id === deck[b].f.id) {
      const nm = [...matched, a, b]
      const nc = combo + 1
      setMatched(nm); setOpen([]); setCombo(nc)
      setScore((s) => s + 100 + (nc - 1) * 50)
      setPops((p) => [...p, { id: Date.now(), text: nc > 1 ? `Combo x${nc}!` : 'Match!', x: b }])
      sfx([660, 880, 1100], 'square', 0.07)
      if (nm.length === deck.length) finish(moves + 1)
    } else {
      lock.current = true
      setCombo(0)
      setTimeout(() => { setWrong([a, b]); sfx([220, 160], 'sawtooth', 0.08, 0.05) }, 450)
      setTimeout(() => { setOpen([]); setWrong([]); lock.current = false }, 950)
    }
  }

  const finish = (finalMoves) => {
    setRunning(false)
    const stars = finalMoves <= L.pairs * 1.5 ? 3 : finalMoves <= L.pairs * 2.2 ? 2 : 1
    const prev = best[level]
    const isBest = !prev || finalMoves < prev.moves || (finalMoves === prev.moves && secs < prev.secs)
    if (isBest) { const nb = { ...best, [level]: { moves: finalMoves, secs } }; setBest(nb); save('flip-best', nb) }
    setTimeout(() => { setWon({ stars, isBest, moves: finalMoves }); confetti(); sfx([523, 659, 784, 1047], 'square', 0.12, 0.07) }, 500)
  }

  const peek = () => {
    if (peekUsed || won) return
    setPeekUsed(true); setPeeking(true); lock.current = true
    sfx([400, 600], 'triangle', 0.1)
    setTimeout(() => { setPeeking(false); lock.current = false }, 1300)
  }

  useEffect(() => {
    if (!pops.length) return
    const t = setTimeout(() => setPops((p) => p.slice(1)), 900)
    return () => clearTimeout(t)
  }, [pops])

  const b = best[level]
  const pct = Math.round((matched.length / deck.length) * 100)

  return (
    <div className="relative min-h-dvh overflow-hidden">
      {/* floating shapes */}
      <div className="pointer-events-none fixed inset-0 -z-0" aria-hidden="true">
        {[['bg-gum', 'left-[4%] top-[12%] size-16 rounded-full', '-12deg', 0], ['bg-lemon', 'right-[6%] top-[18%] size-14 rounded-xl', '18deg', 1], ['bg-mint', 'left-[8%] bottom-[14%] size-12 rounded-xl', '30deg', 2], ['bg-sky', 'right-[10%] bottom-[10%] size-20 rounded-full', '0deg', 3], ['bg-grape', 'left-[46%] top-[4%] size-10 rounded-full', '0deg', 1.5]].map(([c, pos, r, d], i) => (
          <span key={i} className={`absolute border-[3px] border-ink opacity-30 sm:opacity-70 ${c} ${pos} animate-[float_6s_ease-in-out_infinite]`} style={{ '--r': r, animationDelay: `${d}s` }} />
        ))}
        <div className="absolute inset-0 opacity-[.35] [background-image:radial-gradient(#161616_1.2px,transparent_1.2px)] [background-size:22px_22px]" />
      </div>

      <div className="relative mx-auto max-w-[1000px] px-4 pb-14 pt-6 sm:px-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-2 text-[clamp(34px,6vw,52px)] font-extrabold leading-none tracking-tight">
            <span className="chunky inline-grid size-[1.15em] rotate-[-8deg] animate-[wiggle_3s_ease-in-out_infinite] place-items-center rounded-xl bg-gum text-[.7em]">F</span>
            Flipside
          </h1>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setSound((s) => !s)} aria-pressed={sound} className="btn min-h-11 bg-white px-4 text-sm">{sound ? 'Sound on' : 'Sound off'}</button>
            <button type="button" onClick={() => reset()} className="btn min-h-11 bg-lemon px-4 text-sm">New game</button>
          </div>
        </header>

        <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Difficulty">
          {LEVELS.map((l) => (
            <button key={l.id} type="button" onClick={() => { setLevel(l.id); reset(l.id) }} aria-pressed={level === l.id}
              className={`btn min-h-11 px-4 text-sm ${level === l.id ? 'bg-ink text-white' : 'bg-white'}`}>{l.label} <span className="opacity-60">{l.pairs * 2}</span></button>
          ))}
          <button type="button" onClick={peek} disabled={peekUsed || !!won} className="btn ml-auto min-h-11 bg-mint px-4 text-sm" title="Show every card for a moment, once per game">
            Peek {peekUsed ? 'used' : 'x1'}
          </button>
        </div>

        {/* stats */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[['Moves', moves, 'bg-white'], ['Time', fmt(secs), 'bg-white'], ['Score', score, 'bg-lemon'], ['Best', b ? `${b.moves} moves` : '—', 'bg-sky']].map(([k, v, c]) => (
            <div key={k} className={`chunky rounded-2xl px-4 py-3 ${c}`}>
              <p className="text-xs font-bold uppercase tracking-[.14em] opacity-60">{k}</p>
              <p key={String(v)} className="animate-[pop_.3s_ease-out] text-2xl font-extrabold tabular-nums">{v}</p>
            </div>
          ))}
        </div>
        <div className="chunky mt-3 h-5 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100" aria-label="Pairs found">
          <div className="h-full border-r-[3px] border-ink bg-[repeating-linear-gradient(-45deg,#7ee8c4_0_10px,#5fd8ae_10px_20px)] transition-[width] duration-500 ease-out" style={{ width: `${pct}%`, borderRightWidth: pct ? 3 : 0 }} />
        </div>

        {/* board */}
        <div className="relative mt-6">
          <div key={round} className={`mx-auto grid gap-2.5 sm:gap-3.5 ${L.cols} ${level === 'hard' ? 'max-w-[760px]' : 'max-w-[600px]'}`}>
            {deck.map((c, i) => (
              <Card key={c.key + round} c={c} i={i} dealt open={peeking || open.includes(i)} matched={matched.includes(i)} wrong={wrong.includes(i)} disabled={!!won} onFlip={() => flip(i)} />
            ))}
          </div>
          {pops.map((p) => (
            <span key={p.id} className="pointer-events-none absolute left-1/2 top-1/3 z-10 animate-[combo_.9s_ease-out_both] whitespace-nowrap rounded-2xl border-[3px] border-ink bg-lemon px-4 py-2 text-2xl font-extrabold shadow-[4px_4px_0_#161616]">{p.text}</span>
          ))}
          {!running && !moves && !won && <p className="mt-5 text-center font-semibold opacity-70">Flip two cards. Find all the pairs. Combos give bonus points.</p>}
        </div>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t-[3px] border-ink pt-5">
          <p className="max-w-[560px] text-sm font-medium opacity-75">Flipside is a demo game built with React and Tailwind CSS by Nutsa Razmadze. Cards flip in 3D with CSS, the sounds come from the Web Audio API, and best scores stay in your browser.</p>
          <a href={PORTFOLIO_URL} className="btn bg-gum text-sm">← Built by Nutsa · Portfolio</a>
        </footer>
      </div>

      {/* win screen */}
      {won && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" aria-label="You won" className="chunky w-full max-w-[420px] animate-[pop-in_.5s_cubic-bezier(.2,.9,.3,1.3)_both] rounded-[28px] bg-white p-7 text-center shadow-[8px_8px_0_#161616]">
            <div className="flex justify-center gap-2">
              {[1, 2, 3].map((s) => (
                <svg key={s} viewBox="0 0 48 48" className="size-14 animate-[pop-in_.5s_cubic-bezier(.2,.9,.3,1.5)_both]" style={{ animationDelay: `${0.2 + s * 0.15}s` }} aria-hidden="true">
                  <path d="M24 6l5.4 11.4 12.6 1.6-9.2 8.7 2.3 12.5L24 34.1l-11.1 6.1 2.3-12.5L6 19l12.6-1.6z" fill={s <= won.stars ? '#ffe156' : '#eee'} {...S} />
                </svg>
              ))}
            </div>
            <p className="mt-3 text-5xl font-extrabold tracking-tight">You did it!</p>
            {won.isBest && <p className="mx-auto mt-3 inline-block -rotate-3 rounded-xl border-[3px] border-ink bg-gum px-3 py-1 font-extrabold">New best</p>}
            <div className="mt-5 grid grid-cols-3 gap-2 text-left">
              {[['Moves', won.moves], ['Time', fmt(secs)], ['Score', score]].map(([k, v]) => (
                <div key={k} className="rounded-xl border-[3px] border-ink bg-lilac px-3 py-2"><p className="text-[11px] font-bold uppercase opacity-60">{k}</p><p className="text-xl font-extrabold">{v}</p></div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <button type="button" onClick={() => reset()} className="btn bg-lemon">Play again</button>
              {level !== 'hard' && <button type="button" onClick={() => { const n = level === 'easy' ? 'medium' : 'hard'; setLevel(n); reset(n) }} className="btn bg-mint">Try {level === 'easy' ? 'Medium' : 'Hard'}</button>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
