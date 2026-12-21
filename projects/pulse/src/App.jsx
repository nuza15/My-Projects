import { useEffect, useRef, useState } from 'react'
import Reveal from './Reveal'
import { PORTFOLIO_URL } from './config'

// Brutalist confetti: falling squares.
function confetti(n = 60) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const colors = ['#ff5a1f', '#0d0d0d', '#d7ff3a', '#f2f0ea']
  for (let i = 0; i < n; i++) {
    const d = document.createElement('div'), s = 8 + Math.random() * 14
    d.style.cssText = `position:fixed;z-index:80;top:-20px;left:${Math.random() * 100}vw;width:${s}px;height:${s}px;background:${colors[i % 4]};border:2px solid #0d0d0d;pointer-events:none;--dx:${(Math.random() - 0.5) * 200}px;--r:${Math.random() * 720}deg;animation:fall ${1.6 + Math.random() * 1.4}s cubic-bezier(.3,.6,.6,1) ${Math.random() * 0.4}s forwards`
    d.addEventListener('animationend', () => d.remove())
    document.body.appendChild(d)
  }
}

const PRESETS = [
  { name: 'HIIT', work: 40, rest: 20, rounds: 8 },
  { name: 'Tabata', work: 20, rest: 10, rounds: 8 },
  { name: 'Endurance', work: 60, rest: 30, rounds: 6 },
  { name: 'Custom', work: 30, rest: 15, rounds: 5, custom: true },
]
const EXERCISES = [
  { name: 'Squats', reps: '12 reps', sets: 4 },
  { name: 'Push-ups', reps: '10 reps', sets: 3 },
  { name: 'Lunges', reps: '10 each leg', sets: 3 },
  { name: 'Plank', reps: '45 seconds', sets: 3 },
  { name: 'Jump rope', reps: '1 minute', sets: 4 },
]
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* ignore */ } }

function beep(ctx, hz, len = 0.15) {
  if (!ctx) return
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime
  o.frequency.value = hz; o.type = 'square'
  g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len)
}

function Timer({ onFinish }) {
  const [cfg, setCfg] = useState(PRESETS[0])
  const [custom, setCustom] = useState(() => load('pulse-custom', PRESETS[3]))
  useEffect(() => save('pulse-custom', custom), [custom])
  const [phase, setPhase] = useState('ready') // ready | work | rest | done
  const [round, setRound] = useState(1)
  const [left, setLeft] = useState(PRESETS[0].work)
  const [run, setRun] = useState(false)
  const audio = useRef(null)

  const pick = (p) => { const c = p.custom ? custom : p; setCfg(c); setPhase('ready'); setRound(1); setLeft(c.work); setRun(false) }
  const tweak = (k, d, min, max) => { const c = { ...custom, [k]: Math.max(min, Math.min(max, custom[k] + d)) }; setCustom(c); setCfg(c); setPhase('ready'); setRound(1); setLeft(c.work); setRun(false) }
  const reset = () => pick(cfg)

  useEffect(() => {
    if (!run) return
    const id = setInterval(() => {
      setLeft((l) => {
        if (l > 1) { if (l <= 4) beep(audio.current, 660, 0.08); return l - 1 }
        // phase change
        if (phase === 'work' || phase === 'ready') {
          if (round >= cfg.rounds) { setPhase('done'); setRun(false); beep(audio.current, 1200, 0.6); onFinish(Math.round((cfg.work * cfg.rounds) / 60), cfg.name); confetti(); return 0 }
          setPhase('rest'); beep(audio.current, 440, 0.3); return cfg.rest
        }
        setPhase('work'); setRound((r) => r + 1); beep(audio.current, 880, 0.3); return cfg.work
      })
    }, 1000)
    return () => clearInterval(id)
  }, [run, phase, round, cfg, onFinish])

  const start = async () => {
    try { audio.current ||= new (window.AudioContext || window.webkitAudioContext)(); await audio.current.resume() } catch { audio.current = null }
    if (phase === 'done') { reset(); return }
    if (phase === 'ready') { setPhase('work'); beep(audio.current, 880, 0.3) }
    setRun((r) => !r)
  }

  const total = phase === 'rest' ? cfg.rest : cfg.work
  const pct = phase === 'done' ? 1 : 1 - left / total
  const color = phase === 'rest' ? '#d7ff3a' : '#ff5a1f'
  const R = 120, C = 2 * Math.PI * R

  return (
    <section className={`box h-fit p-5 transition-colors sm:p-7 ${phase === 'work' && run ? 'bg-blaze' : ''}`}>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button key={p.name} onClick={() => pick(p)} aria-pressed={cfg.name === p.name}
            className={`min-h-11 border-[3px] border-coal px-3 text-[13px] font-bold uppercase ${cfg.name === p.name ? 'bg-coal text-bone' : 'bg-bone'}`}>
            {p.custom ? 'Custom' : `${p.name} ${p.work}/${p.rest} ×${p.rounds}`}
          </button>
        ))}
      </div>
      {cfg.custom && (
        <div className="mt-3 grid grid-cols-3 gap-2" style={{ animation: 'rise .4s both' }}>
          {[['work', 'Work', 5, 5, 180, 's'], ['rest', 'Rest', 5, 0, 120, 's'], ['rounds', 'Rounds', 1, 1, 20, '']].map(([k, l, st, mn, mx, u]) => (
            <div key={k} className="border-[3px] border-coal bg-bone p-2 text-center">
              <p className="text-[11px] font-bold uppercase">{l}</p>
              <div className="mt-1 flex items-center justify-between">
                <button onClick={() => tweak(k, -st, mn, mx)} className="grid size-9 place-items-center border-2 border-coal font-bold" aria-label={`Less ${l}`}>−</button>
                <span className="font-bold tabular-nums">{custom[k]}{u}</span>
                <button onClick={() => tweak(k, st, mn, mx)} className="grid size-9 place-items-center border-2 border-coal font-bold" aria-label={`More ${l}`}>+</button>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="relative mx-auto mt-6 aspect-square w-full max-w-[320px]" style={run ? { animation: `beat ${phase === 'rest' ? 1.6 : 0.85}s ease-in-out infinite` } : undefined}>
        <svg viewBox="0 0 280 280" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="140" cy="140" r={R} fill="none" stroke="#0d0d0d" strokeWidth="22" />
          <circle cx="140" cy="140" r={R} fill="none" stroke={phase === 'work' && run ? '#f2f0ea' : color} strokeWidth="14" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} className="transition-[stroke-dashoffset] duration-1000 ease-linear" />
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center" aria-live="polite">
          <div>
            <p className="font-heavy text-[22px] uppercase">{phase === 'ready' ? 'Ready' : phase === 'done' ? 'Done!' : phase}</p>
            <p key={phase} className="font-mono text-[64px] font-bold leading-none tabular-nums" style={{ animation: 'stamp .35s both' }}>{mmss(left)}</p>
            <p className="mt-1 text-[14px] font-bold">ROUND {Math.min(round, cfg.rounds)}/{cfg.rounds}</p>
          </div>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <button onClick={start} className="btn bg-coal text-[20px] text-bone">{phase === 'done' ? 'Again' : run ? 'Pause' : phase === 'ready' ? 'Start' : 'Resume'}</button>
        <button onClick={reset} className="btn bg-bone text-[20px]">Reset</button>
      </div>
      <div className="mt-6 border-t-[3px] border-coal pt-4">
        <p className="text-[13px] font-bold uppercase">Rounds</p>
        <div className="mt-2 flex gap-1.5">
          {Array.from({ length: cfg.rounds }, (_, i) => {
            const done = phase === 'done' || i < round - 1 || (i === round - 1 && phase === 'rest')
            const now = i === round - 1 && phase === 'work'
            return <span key={i} className={`h-8 flex-1 border-[3px] border-coal ${done ? 'bg-coal' : now ? 'bg-volt' : 'bg-bone'}`} />
          })}
        </div>
        <p className="mt-3 text-[13px]">{cfg.work}s work, {cfg.rest}s rest, {cfg.rounds} rounds. Beeps count down the last 3 seconds of each phase.</p>
      </div>
    </section>
  )
}

export default function App() {
  const [sets, setSets] = useState(() => load('pulse-sets', {}))
  const [week, setWeek] = useState(() => load('pulse-week', [true, false, true, true, false, false, false]))
  const [mins, setMins] = useState(() => load('pulse-mins', 64))
  const [log, setLog] = useState(() => load('pulse-log', []))
  useEffect(() => save('pulse-log', log), [log])
  useEffect(() => save('pulse-sets', sets), [sets])
  useEffect(() => save('pulse-week', week), [week])
  useEffect(() => save('pulse-mins', mins), [mins])

  const today = (new Date().getDay() + 6) % 7
  const doneSets = EXERCISES.reduce((s, e) => s + Math.min(sets[e.name] || 0, e.sets), 0)
  const allSets = EXERCISES.reduce((s, e) => s + e.sets, 0)
  const pct = Math.round((doneSets / allSets) * 100)
  let streak = 0
  for (let i = today; i >= 0 && week[i]; i--) streak++

  return (
    <div className="mx-auto max-w-[1200px] p-4 sm:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b-[3px] border-coal pb-5">
        <h1 className="font-heavy text-[clamp(64px,13vw,150px)] uppercase leading-[0.8] tracking-tight" style={{ animation: 'slam .8s cubic-bezier(.2,.8,.2,1) both' }}>Pulse<span className="text-blaze">.</span></h1>
        <p className="max-w-[30ch] text-[14px] font-bold uppercase">Train hard. Rest harder. Interval timer and workout tracker.</p>
      </header>
      <div className="-mx-4 mt-6 overflow-hidden border-y-[3px] border-coal bg-coal py-2 text-bone sm:-mx-8" aria-hidden="true">
        <div className="flex w-max" style={{ animation: 'marquee 18s linear infinite' }}>
          {Array.from({ length: 12 }, (_, i) => <span key={i} className="px-4 font-heavy text-[18px] uppercase">Train hard <span className="text-blaze">■</span> Rest harder <span className="text-volt">■</span></span>)}
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-8">
          <Timer onFinish={(m, name) => { setMins((x) => x + m); setWeek((w) => w.map((d, i) => (i === today ? true : d))); setLog((l) => [{ name, m, at: Date.now() }, ...l].slice(0, 6)) }} />
          <Reveal className="box p-5">
            <h2 className="font-heavy text-[24px] uppercase">History</h2>
            {log.length ? (
              <ul className="mt-3 divide-y-[3px] divide-coal border-y-[3px] border-coal">
                {log.map((x) => (
                  <li key={x.at} className="flex justify-between gap-3 py-2.5 text-[14px]" style={{ animation: 'rise .4s both' }}>
                    <span className="font-bold uppercase">{x.name}</span>
                    <span>{x.m} min · {new Date(x.at).toLocaleString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-2 text-[14px]">Finish a timer session and it shows up here.</p>}
          </Reveal>
        </div>

        <div className="space-y-8">
          <section className="grid grid-cols-3 gap-3">
            {[[`${pct}%`, 'today'], [streak, streak === 1 ? 'day streak' : 'day streak'], [mins, 'min this week']].map(([n, l]) => (
              <Reveal key={l} className="box p-3 transition-transform hover:-translate-y-1 sm:p-4">
                <p className="font-heavy text-[clamp(30px,5vw,48px)] leading-none">{n}</p>
                <p className="mt-1 text-[12px] font-bold uppercase">{l}</p>
              </Reveal>
            ))}
          </section>

          <section className="box p-5">
            <div className="flex items-baseline justify-between"><h2 className="font-heavy text-[24px] uppercase">Today</h2><span className="text-[13px] font-bold">{doneSets}/{allSets} SETS · TAP TO LOG</span></div>
            <div className="mt-3 h-4 border-[3px] border-coal"><div className="h-full bg-blaze transition-all" style={{ width: `${pct}%` }} /></div>
            <ul className="mt-4 divide-y-[3px] divide-coal border-y-[3px] border-coal">
              {EXERCISES.map((e) => {
                const n = sets[e.name] || 0
                return (
                  <li key={e.name} className="flex flex-wrap items-center gap-3 py-3">
                    <div className="min-w-[8em] flex-1"><p className="font-heavy text-[18px] uppercase">{e.name}</p><p className="text-[13px]">{e.reps}</p></div>
                    <div className="flex gap-1.5">
                      {Array.from({ length: e.sets }, (_, i) => (
                        <button key={i} onClick={() => { const nx = n === i + 1 ? i : i + 1; setSets((s) => ({ ...s, [e.name]: nx })); if (doneSets - Math.min(n, e.sets) + nx === allSets) confetti(90) }} aria-label={`${e.name} set ${i + 1}${i < n ? ', done' : ''}`}
                          className={`grid size-11 place-items-center border-[3px] border-coal font-bold transition-colors ${i < n ? 'bg-coal text-volt' : 'bg-bone hover:bg-blaze'}`}><span key={i < n ? 'y' : 'n'} style={i < n ? { animation: 'stamp .3s both' } : undefined}>{i < n ? '✓' : i + 1}</span></button>
                      ))}
                    </div>
                  </li>
                )
              })}
            </ul>
            <button onClick={() => setSets({})} className="mt-4 text-[13px] font-bold uppercase underline">Clear today</button>
          </section>

          <section className="box p-5">
            <h2 className="font-heavy text-[24px] uppercase">This week</h2>
            <div className="mt-4 grid grid-cols-7 gap-1.5">
              {DAYS.map((d, i) => (
                <button key={d} onClick={() => setWeek((w) => w.map((x, j) => (j === i ? !x : x)))} aria-pressed={week[i]}
                  className={`flex aspect-[3/4] min-h-14 flex-col items-center justify-center border-[3px] border-coal text-[12px] font-bold uppercase ${week[i] ? 'bg-blaze' : 'bg-bone'} ${i === today ? 'outline outline-[3px] outline-offset-2 outline-coal' : ''}`}>
                  {d}<span className="font-heavy text-[18px]">{week[i] ? '■' : '□'}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-[13px]">Tap a day to mark it trained. Finishing a timer session marks today.</p>
          </section>
        </div>
      </div>
      <a href={PORTFOLIO_URL} className="btn mt-12 bg-blaze text-[15px]">← Built by Nutsa · Portfolio</a>
      <footer className="mt-6 border-t-[3px] border-coal pt-4 text-[13px] font-bold uppercase">Pulse is a demo fitness app built with React and Tailwind CSS by Nutsa Razmadze.</footer>
    </div>
  )
}
