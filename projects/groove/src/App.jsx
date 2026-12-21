import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Engine } from './engine'
import { TRACKS, duration } from './tracks'
import Reveal from './Reveal'
import { PORTFOLIO_URL } from './config'

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* ignore */ } }
const MOODS = ['All', 'Chill', 'Hype', 'Dreamy']

/* ---------- icons ---------- */
const I = {
  play: <path d="M8 5.5v13l11-6.5z" fill="currentColor" />,
  pause: <g fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.2" /><rect x="13.5" y="5" width="4" height="14" rx="1.2" /></g>,
  next: <g fill="currentColor"><path d="M5 6v12l9-6z" /><rect x="15.5" y="6" width="3" height="12" rx="1" /></g>,
  prev: <g fill="currentColor"><path d="M19 6v12l-9-6z" /><rect x="5.5" y="6" width="3" height="12" rx="1" /></g>,
  shuffle: <path d="M3 7h3.5c4 0 6 10 10 10H21m0 0-3-3m3 3-3 3M3 17h3.5c1.4 0 2.6-1.2 3.6-2.8m3.8-4.4C14.9 8.2 16 7 17.5 7H21m0 0-3-3m3 3-3 3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  repeat: <path d="M4 11V9a3 3 0 0 1 3-3h12m0 0-3-3m3 3-3 3M20 13v2a3 3 0 0 1-3 3H5m0 0 3 3m-3-3 3-3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  heart: <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z" fill="currentColor" />,
  heartO: <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />,
  vol: <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  mute: <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4zM16 10l4 4m0-4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  search: <path d="m20 20-4.5-4.5M10.5 17a6.5 6.5 0 1 1 0-13 6.5 6.5 0 0 1 0 13z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />,
}
const Ico = ({ n, className = 'size-5' }) => <svg viewBox="0 0 24 24" className={className} aria-hidden="true">{I[n]}</svg>

/* ---------- generated cover art ---------- */
function Cover({ t, className = '' }) {
  const [a, b, bg] = t.colors
  const s = t.seed
  const shapes = {
    0: <g>{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx="50" cy="50" r={44 - i * 9} fill="none" stroke={i % 2 ? a : b} strokeWidth="3" opacity={1 - i * 0.15} />)}</g>,
    1: <g><circle cx="50" cy="58" r="26" fill={`url(#g${t.id})`} />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x="10" y={62 + i * 6} width="80" height={2 + i * 0.6} fill={bg} />)}</g>,
    2: <g>{[0, 1, 2, 3].map((i) => <path key={i} d={`M0 ${40 + i * 14} Q25 ${28 + i * 14} 50 ${40 + i * 14} T100 ${40 + i * 14}`} fill="none" stroke={i % 2 ? a : b} strokeWidth="4" strokeLinecap="round" />)}</g>,
    3: <g><circle cx="38" cy="44" r="22" fill={a} opacity=".9" /><circle cx="60" cy="58" r="22" fill={b} opacity=".85" style={{ mixBlendMode: 'screen' }} /></g>,
  }
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs><linearGradient id={`g${t.id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect width="100" height="100" fill={bg} />
      <rect width="100" height="100" fill={`url(#g${t.id})`} opacity=".25" />
      {shapes[s % 4]}
      <text x="8" y="94" fontFamily="Syne" fontWeight="800" fontSize="8" fill="#fff" opacity=".85">{t.title.toUpperCase()}</text>
    </svg>
  )
}

function Eq({ on, className = '' }) {
  return (
    <span className={`eq flex h-3.5 items-end gap-[2px] ${className}`} aria-hidden="true">
      {[0, 1, 2, 3].map((i) => <span key={i} className="w-[3px] rounded-full bg-[var(--accent)]" style={{ height: '100%', animationDelay: `${i * 0.15}s`, animationPlayState: on ? 'running' : 'paused' }} />)}
    </span>
  )
}

/* ---------- radial visualizer around the record ---------- */
function Visualizer({ engine, playing, accent }) {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current, g = c.getContext('2d')
    let raf, t = 0
    const data = new Uint8Array(128)
    const draw = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth
      if (c.width !== w * dpr) { c.width = w * dpr; c.height = w * dpr }
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, w, w)
      const an = engine.analyser
      if (an && playing) an.getByteFrequencyData(data)
      t += 0.02
      const n = 72, cx = w / 2, r0 = w * 0.36
      g.lineCap = 'round'
      for (let i = 0; i < n; i++) {
        const k = Math.floor((i < n / 2 ? i : n - i) * 1.4) + 2
        const v = an && playing ? data[k] / 255 : 0.08 + 0.05 * Math.sin(t * 2 + i * 0.4)
        const len = 4 + v * w * 0.11
        const ang = (i / n) * Math.PI * 2 - Math.PI / 2
        g.strokeStyle = accent
        g.globalAlpha = 0.35 + v * 0.65
        g.lineWidth = Math.max(2, w * 0.008)
        g.beginPath()
        g.moveTo(cx + Math.cos(ang) * r0, cx + Math.sin(ang) * r0)
        g.lineTo(cx + Math.cos(ang) * (r0 + len), cx + Math.sin(ang) * (r0 + len))
        g.stroke()
      }
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [engine, playing, accent])
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 size-full" aria-hidden="true" />
}

function Record({ t, playing, engine }) {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[460px]">
      <Visualizer engine={engine} playing={playing} accent={t.colors[0]} />
      <div className="absolute inset-[16%] rounded-full shadow-[0_40px_80px_-20px_rgb(0_0_0/.8)]">
        <div className="spin size-full rounded-full bg-[repeating-radial-gradient(circle,#111_0_2px,#1c1c22_2px_4px)] p-[30%] ring-1 ring-white/10" style={{ animationPlayState: playing ? 'running' : 'paused' }}>
          <Cover t={t} className="size-full rounded-full" />
        </div>
        <span className="absolute inset-0 rounded-full bg-[conic-gradient(from_200deg,transparent,rgb(255_255_255/.12),transparent_30%,transparent_60%,rgb(255_255_255/.08),transparent_80%)]" aria-hidden="true" />
        <span className="absolute left-1/2 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-void ring-2 ring-white/30" aria-hidden="true" />
      </div>
      {/* tonearm */}
      <svg viewBox="0 0 100 100" className="absolute right-[2%] top-[2%] w-[34%] origin-[80%_14%] transition-transform duration-700 ease-[cubic-bezier(.3,1.4,.5,1)]" style={{ transform: `rotate(${playing ? 24 : 0}deg)` }} aria-hidden="true">
        <circle cx="80" cy="14" r="10" fill="#2a2a33" stroke="#555" strokeWidth="2" />
        <path d="M80 14 L74 70 L58 88" fill="none" stroke="#d4d4dc" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="50" y="82" width="14" height="10" rx="2" transform="rotate(40 57 87)" fill="#e4e4ea" />
      </svg>
    </div>
  )
}

export default function App() {
  const engine = useMemo(() => new Engine(), [])
  const [idx, setIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)
  const [pos, setPos] = useState(0)
  const [vol, setVol] = useState(() => load('groove-vol', 0.8))
  const [muted, setMuted] = useState(false)
  const [liked, setLiked] = useState(() => load('groove-liked', ['rooftops']))
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState('all') // off | all | one
  const [mood, setMood] = useState('All')
  const [q, setQ] = useState('')
  const [onlyLiked, setOnlyLiked] = useState(false)
  const [heartPop, setHeartPop] = useState(0)
  const t = TRACKS[idx]
  const dur = duration(t)

  const list = useMemo(() => TRACKS.filter((x) =>
    (mood === 'All' || x.mood === mood) && (!onlyLiked || liked.includes(x.id)) &&
    `${x.title} ${x.artist}`.toLowerCase().includes(q.trim().toLowerCase())), [mood, q, onlyLiked, liked])

  useEffect(() => save('groove-liked', liked), [liked])
  useEffect(() => { save('groove-vol', vol); engine.setVolume(muted ? 0 : vol) }, [vol, muted, engine])

  const start = useCallback(async (i, at = 0) => {
    setIdx(i)
    engine.load(TRACKS[i], at)
    await engine.play()
    setStarted(true)
    setPlaying(true)
  }, [engine])

  const pickNext = useCallback((dir = 1) => {
    if (shuffle) {
      let n = idx
      while (TRACKS.length > 1 && n === idx) n = Math.floor(Math.random() * TRACKS.length)
      return n
    }
    return (idx + dir + TRACKS.length) % TRACKS.length
  }, [idx, shuffle])

  const toggle = useCallback(async () => {
    if (!started) return start(idx, pos)
    if (playing) { await engine.pause(); setPlaying(false) } else { await engine.play(); setPlaying(true) }
  }, [started, playing, idx, start, engine])

  const next = useCallback(() => start(pickNext(1)), [start, pickNext])
  const prev = useCallback(() => (engine.position() > 3 ? start(idx) : start(pickNext(-1))), [engine, start, idx, pickNext])

  // when a track finishes
  useEffect(() => {
    engine.onEnd = () => {
      if (repeat === 'one') start(idx)
      else if (repeat === 'all' || shuffle || idx < TRACKS.length - 1) start(pickNext(1))
      else { setPlaying(false); setStarted(false); setPos(0) }
    }
  }, [engine, repeat, idx, shuffle, start, pickNext])

  // progress clock
  useEffect(() => {
    let raf
    const loop = () => { setPos(engine.position()); raf = requestAnimationFrame(loop) }
    if (playing) loop()
    return () => cancelAnimationFrame(raf)
  }, [playing, engine])

  const seek = (s) => { setPos(s); if (started) engine.seek(s) }

  // keyboard
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input')) return
      if (e.code === 'Space') { e.preventDefault(); toggle() }
      else if (e.key === 'ArrowRight' && started) seek(Math.min(dur - 1, engine.position() + 5))
      else if (e.key === 'ArrowLeft' && started) seek(Math.max(0, engine.position() - 5))
      else if (e.key.toLowerCase() === 'n') next()
      else if (e.key.toLowerCase() === 'p') prev()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  const like = (id) => { setLiked((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])); setHeartPop((n) => n + 1) }
  const isLiked = liked.includes(t.id)
  const upNext = [1, 2, 3].map((k) => TRACKS[(idx + k) % TRACKS.length])
  const style = { '--accent': t.colors[0], '--accent2': t.colors[1] }

  return (
    <div style={style} className="relative min-h-dvh pb-40">
      {/* aurora */}
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-[10%] -top-[20%] size-[60vmax] rounded-full opacity-40 blur-[90px] transition-colors duration-[1500ms] animate-[float_18s_ease-in-out_infinite]" style={{ background: t.colors[0] }} />
        <div className="absolute -bottom-[25%] -right-[10%] size-[55vmax] rounded-full opacity-35 blur-[100px] transition-colors duration-[1500ms] animate-[float_22s_ease-in-out_infinite_reverse]" style={{ background: t.colors[1] }} />
        <div className="absolute inset-0 bg-void/40" />
        <div className="absolute inset-0 opacity-[.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]" />
      </div>

      <div className="relative mx-auto grid max-w-[1280px] gap-6 px-4 pt-5 sm:px-6 lg:grid-cols-[1fr_360px] lg:pt-8">
        <header className="flex items-center justify-between lg:col-span-2">
          <a href="#" className="flex items-center gap-2.5" aria-label="Groove home">
            <span className="grid size-10 place-items-center rounded-full bg-[conic-gradient(var(--accent),var(--accent2),var(--accent))] transition-[background] duration-1000"><span className="size-3 rounded-full bg-void" /></span>
            <span className="font-display text-2xl font-extrabold tracking-tight">groove</span>
          </a>
          <p className="hidden text-sm text-mist sm:block">Every track here is synthesized live in your browser.</p>
        </header>

        {/* now playing */}
        <main className="glass grid items-center gap-6 overflow-hidden p-5 sm:p-8 md:grid-cols-[1fr_1fr]">
          <Record t={t} playing={playing} engine={engine} />
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.2em] text-mist">
              <Eq on={playing} /> {playing ? 'Now playing' : started ? 'Paused' : 'Ready to play'}
            </p>
            <h1 key={t.id} className="mt-3 animate-[title-in_.7s_cubic-bezier(.2,.7,.2,1)_both] font-display text-[clamp(40px,6vw,72px)] font-extrabold leading-[.95] tracking-tight">{t.title}</h1>
            <p key={t.id + 'a'} className="mt-2 animate-[title-in_.7s_.08s_cubic-bezier(.2,.7,.2,1)_both] text-lg text-mist">{t.artist} · <span className="text-white/60">{t.mood}, {t.bpm} bpm</span></p>

            <div className="mt-7 flex items-center gap-3">
              <button type="button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} className="grid size-16 place-items-center rounded-full bg-white text-void shadow-[0_10px_40px_-8px_var(--accent)] transition-transform hover:scale-105 active:scale-95">
                <Ico n={playing ? 'pause' : 'play'} className="size-7" />
              </button>
              <button type="button" onClick={() => like(t.id)} aria-pressed={isLiked} aria-label={isLiked ? 'Remove from liked' : 'Like this track'} className={`grid size-12 place-items-center rounded-full border border-white/15 transition-colors ${isLiked ? 'text-[var(--accent)]' : 'text-mist hover:text-white'}`}>
                <span key={heartPop} className="animate-[pop_.4s_ease-out]"><Ico n={isLiked ? 'heart' : 'heartO'} className="size-6" /></span>
              </button>
            </div>

            <div className="mt-8">
              <p className="text-xs font-semibold uppercase tracking-[.2em] text-mist">Up next</p>
              <ul className="mt-3 grid gap-2">
                {upNext.map((u) => (
                  <li key={u.id}>
                    <button type="button" onClick={() => start(TRACKS.indexOf(u))} className="group flex w-full items-center gap-3 rounded-2xl p-1.5 text-left transition-colors hover:bg-white/[.06]">
                      <Cover t={u} className="size-11 rounded-xl transition-transform group-hover:scale-105" />
                      <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{u.title}</span><span className="block truncate text-sm text-dim">{u.artist}</span></span>
                      <span className="text-sm tabular-nums text-dim">{fmt(duration(u))}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </main>

        {/* library */}
        <aside className="glass flex flex-col p-4 sm:p-5 lg:max-h-[calc(100dvh-180px)]">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Library</h2>
            <button type="button" onClick={() => setOnlyLiked((v) => !v)} aria-pressed={onlyLiked} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors ${onlyLiked ? 'bg-white text-void' : 'bg-white/[.07] text-mist hover:text-white'}`}>
              <Ico n="heart" className="size-4" /> Liked {liked.length}
            </button>
          </div>
          <label className="mt-4 flex items-center gap-2 rounded-2xl bg-white/[.07] px-3 py-2.5 focus-within:ring-2 focus-within:ring-[var(--accent)]">
            <Ico n="search" className="size-4 text-dim" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tracks or artists" className="w-full bg-transparent text-sm outline-none placeholder:text-dim" />
          </label>
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Mood">
            {MOODS.map((m) => (
              <button key={m} type="button" onClick={() => setMood(m)} aria-pressed={mood === m} className={`rounded-full px-3 py-1 text-sm transition-all ${mood === m ? 'bg-[var(--accent)] text-void' : 'bg-white/[.07] text-mist hover:bg-white/[.12]'}`}>{m}</button>
            ))}
          </div>
          <ul className="-mx-1 mt-3 grid gap-1 overflow-y-auto pr-1">
            {list.map((x, i) => {
              const k = TRACKS.indexOf(x), cur = k === idx
              return (
                <Reveal as="li" key={x.id} delay={i * 40}>
                  <button type="button" onClick={() => (cur ? toggle() : start(k))} className={`group flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-colors ${cur ? 'bg-white/[.1]' : 'hover:bg-white/[.05]'}`}>
                    <span className="relative">
                      <Cover t={x} className="size-12 rounded-xl" />
                      <span className="absolute inset-0 grid place-items-center rounded-xl bg-black/50 opacity-0 transition-opacity group-hover:opacity-100"><Ico n={cur && playing ? 'pause' : 'play'} className="size-5" /></span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate font-semibold ${cur ? 'text-[var(--accent)]' : ''}`}>{x.title}</span>
                      <span className="block truncate text-sm text-dim">{x.artist}</span>
                    </span>
                    {cur && started ? <Eq on={playing} /> : liked.includes(x.id) && <Ico n="heart" className="size-4 text-white/40" />}
                    <span className="w-10 text-right text-sm tabular-nums text-dim">{fmt(duration(x))}</span>
                  </button>
                </Reveal>
              )
            })}
            {!list.length && <li className="p-6 text-center text-sm text-dim">Nothing matches. Try another mood.</li>}
          </ul>
        </aside>

        <footer className="pb-4 text-sm text-dim lg:col-span-2">
          <p>Groove is a demo music player built with React, Tailwind CSS and the Web Audio API by Nutsa Razmadze. Keys: Space to play, arrows to seek, N and P for next and previous.</p>
          <a href={PORTFOLIO_URL} className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-4 text-[13px] font-semibold text-white backdrop-blur transition-transform hover:-translate-y-0.5">← Built by Nutsa · Portfolio</a>
        </footer>
      </div>

      {/* player bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 p-3 sm:p-4">
        <div className="glass mx-auto grid max-w-[1280px] grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 !rounded-[28px] !bg-void/70 px-4 py-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 items-center gap-3">
            <Cover t={t} className={`size-12 shrink-0 rounded-xl ${playing ? 'animate-[pop_.6s_ease-out]' : ''}`} />
            <div className="min-w-0"><p className="truncate font-semibold">{t.title}</p><p className="truncate text-sm text-dim">{t.artist}</p></div>
          </div>
          <div className="flex items-center justify-end gap-1 md:justify-center sm:gap-2">
            <button type="button" onClick={() => setShuffle((s) => !s)} aria-pressed={shuffle} aria-label="Shuffle" className={`hidden size-10 place-items-center rounded-full sm:grid ${shuffle ? 'text-[var(--accent)]' : 'text-dim hover:text-white'}`}><Ico n="shuffle" /></button>
            <button type="button" onClick={prev} aria-label="Previous" className="grid size-10 place-items-center rounded-full text-mist hover:text-white"><Ico n="prev" /></button>
            <button type="button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} className="grid size-12 place-items-center rounded-full bg-white text-void transition-transform hover:scale-105 active:scale-95"><Ico n={playing ? 'pause' : 'play'} className="size-6" /></button>
            <button type="button" onClick={next} aria-label="Next" className="grid size-10 place-items-center rounded-full text-mist hover:text-white"><Ico n="next" /></button>
            <button type="button" onClick={() => setRepeat((r) => (r === 'off' ? 'all' : r === 'all' ? 'one' : 'off'))} aria-label={`Repeat: ${repeat}`} className={`relative hidden size-10 place-items-center rounded-full sm:grid ${repeat !== 'off' ? 'text-[var(--accent)]' : 'text-dim hover:text-white'}`}>
              <Ico n="repeat" />{repeat === 'one' && <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-[var(--accent)] text-[9px] font-bold text-void">1</span>}
            </button>
          </div>
          <div className="hidden items-center justify-end gap-2 md:flex">
            <button type="button" onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Unmute' : 'Mute'} className="text-mist hover:text-white"><Ico n={muted || vol === 0 ? 'mute' : 'vol'} /></button>
            <input type="range" min="0" max="1" step="0.01" value={muted ? 0 : vol} onChange={(e) => { setMuted(false); setVol(+e.target.value) }} aria-label="Volume" className="range w-28" style={{ '--p': `${(muted ? 0 : vol) * 100}%` }} />
          </div>
          <div className="col-span-2 flex items-center gap-3 md:col-span-3">
            <span className="w-10 text-right text-xs tabular-nums text-dim">{fmt(pos)}</span>
            <input type="range" min="0" max={dur} step="0.1" value={Math.min(pos, dur)} onChange={(e) => seek(+e.target.value)} aria-label="Seek" className="range flex-1" style={{ '--p': `${(pos / dur) * 100}%` }} />
            <span className="w-10 text-xs tabular-nums text-dim">{fmt(dur)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
