import { useEffect, useMemo, useRef, useState } from 'react'
import Scene from './Scene'
import { PLACES, VIBES } from './data'
import Reveal from './Reveal'
import { PORTFOLIO_URL } from './config'

const reduceMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

function CountUp({ value }) {
  const [v, setV] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    if (reduceMotion) { setV(value); return }
    const a = from.current, t0 = performance.now()
    let raf
    const step = (t) => { const k = Math.min(1, (t - t0) / 700); setV(Math.round(a + (value - a) * (1 - (1 - k) ** 3))); if (k < 1) raf = requestAnimationFrame(step); else from.current = value }
    raf = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(raf); from.current = value }
  }, [value])
  return <>{v.toLocaleString()}</>
}

const Plane = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true"><path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5z" fill="currentColor" /></svg>
)

const todayISO = () => { const d = new Date(); d.setDate(d.getDate() + 14); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const nice = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
const load = () => { try { return JSON.parse(localStorage.getItem('wander-trip')) || null } catch { return null } }

export default function App() {
  const saved = load()
  const [vibe, setVibe] = useState('All')
  const [q, setQ] = useState('')
  const [trip, setTrip] = useState(saved?.trip || [{ id: 'tbilisi', days: 2 }, { id: 'kazbegi', days: 2 }])
  const [people, setPeople] = useState(saved?.people || 2)
  const [start, setStart] = useState(saved?.start || todayISO())
  const [pulse, setPulse] = useState(false)

  useEffect(() => { try { localStorage.setItem('wander-trip', JSON.stringify({ trip, people, start })) } catch { /* ignore */ } }, [trip, people, start])

  const list = PLACES.filter((p) => (vibe === 'All' || p.vibe === vibe) && (p.name + p.blurb).toLowerCase().includes(q.toLowerCase()))
  const inTrip = (id) => trip.some((t) => t.id === id)
  const toggle = (p) => {
    setTrip((t) => (inTrip(p.id) ? t.filter((x) => x.id !== p.id) : [...t, { id: p.id, days: p.days }]))
    setPulse(true); setTimeout(() => setPulse(false), 500)
  }
  const setDays = (id, d) => setTrip((t) => t.map((x) => (x.id === id ? { ...x, days: Math.max(1, Math.min(14, d)) } : x)))
  const move = (i, dir) => setTrip((t) => { const a = [...t]; const j = i + dir; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a })

  const plan = useMemo(() => {
    let d = new Date(start + 'T00:00:00')
    return trip.map((t) => {
      const p = PLACES.find((x) => x.id === t.id)
      const from = new Date(d); d.setDate(d.getDate() + t.days)
      const to = new Date(d); to.setDate(to.getDate() - 1)
      return { ...p, days: t.days, from, to, cost: p.price * t.days * people }
    })
  }, [trip, start, people])
  const [copied, setCopied] = useState('')
  const surprise = () => {
    const pool = [...PLACES].sort(() => Math.random() - 0.5).slice(0, 3 + Math.floor(Math.random() * 2))
    setTrip(pool.map((p) => ({ id: p.id, days: p.days })))
    setPulse(true); setTimeout(() => setPulse(false), 500)
  }
  const copy = async () => {
    const text = plan.map((p, i) => `${i + 1}. ${p.name}: ${nice(p.from)} to ${nice(p.to)} (${p.days} ${p.days === 1 ? 'day' : 'days'})`).join('\n') + `\nTotal: $${plan.reduce((s, p) => s + p.cost, 0)} for ${people}`
    try { await navigator.clipboard.writeText(text); setCopied('Copied!') } catch { setCopied('Could not copy') }
    setTimeout(() => setCopied(''), 1800)
  }
  const totalDays = plan.reduce((s, p) => s + p.days, 0)
  const total = plan.reduce((s, p) => s + p.cost, 0)

  return (
    <>
      <header className="relative overflow-hidden bg-sky-soft">
        <div className="absolute -right-28 -top-28 size-56 sm:-right-24 sm:-top-24 sm:size-72" aria-hidden="true">
          <svg viewBox="0 0 100 100" className="absolute -inset-10 animate-[spin_40s_linear_infinite] text-sun/60">{Array.from({ length: 16 }, (_, i) => <rect key={i} x="49" y="0" width="2" height="12" rx="1" fill="currentColor" transform={`rotate(${i * 22.5} 50 50)`} />)}</svg>
          <div className="absolute inset-0 rounded-full bg-sun" />
        </div>
        <svg viewBox="0 0 1200 400" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden h-full w-full sm:block" aria-hidden="true">
          <path id="flight" d="M-40 390 C 250 300, 560 400, 800 250 S 1100 60, 1260 110" fill="none" stroke="#10294a" strokeOpacity=".18" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" />
        </svg>
        {!reduceMotion && (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden h-full w-full sm:block" aria-hidden="true">
            <g><path d="M-14 -6 L16 0 L-14 6 L-8 0z" fill="#ff6b57" /><animateMotion dur="11s" repeatCount="indefinite" rotate="auto"><mpath href="#flight" /></animateMotion></g>
          </svg>
        )}
        <div className="relative mx-auto max-w-[1200px] px-4 pb-14 pt-6 sm:px-8">
          <nav className="flex items-center justify-between">
            <p className="font-round text-[28px] font-bold">wander<span className="text-coral">.</span></p>
            <a href="#trip" className={`inline-flex min-h-11 items-center gap-2 rounded-full bg-deep px-5 font-round font-semibold text-white transition-transform ${pulse ? 'scale-110' : ''}`}>
              My trip <span className="grid size-6 place-items-center rounded-full bg-sun text-[13px] text-deep">{trip.length}</span>
            </a>
          </nav>
          <h1 className="mt-12 max-w-[14ch] animate-[rise_.9s_.1s_both] font-round text-[clamp(44px,7vw,84px)] font-bold leading-[0.95]">Plan your Georgia road trip</h1>
          <p className="mt-4 max-w-[46ch] animate-[rise_.9s_.25s_both] text-[18px] text-mist">Pick places you love, set how long to stay, and watch your dates and budget build themselves.</p>
          <div className="mt-8 flex max-w-[560px] animate-[rise_.9s_.4s_both] items-center gap-2 rounded-full bg-white p-2 shadow-[0_10px_30px_-12px_rgba(16,41,74,.35)]">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search mountains, wine, beaches..." aria-label="Search destinations" className="min-h-11 flex-1 rounded-full px-4 text-[16px] outline-none" />
            <a href="#places" className="inline-flex min-h-11 items-center rounded-full bg-coral px-6 font-round font-semibold text-white">Explore</a>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-10 sm:px-8 lg:grid-cols-[1fr_380px]">
        <main id="places" className="scroll-mt-6">
          <div className="flex flex-wrap gap-2">
            {VIBES.map((v) => (
              <button key={v} onClick={() => setVibe(v)} aria-pressed={vibe === v}
                className={`min-h-11 rounded-full px-5 font-round font-semibold transition-colors ${vibe === v ? 'bg-sky text-white' : 'bg-white text-deep ring-2 ring-sky-soft hover:ring-sky'}`}>{v}</button>
            ))}
          </div>
          <div key={vibe} className="mt-6 grid gap-5 sm:grid-cols-2">
            {list.map((p, i) => (
              <Reveal as="article" key={p.id} delay={(i % 2) * 110} className="group overflow-hidden rounded-[28px] bg-white shadow-[0_14px_40px_-22px_rgba(16,41,74,.45)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_50px_-22px_rgba(16,41,74,.5)]">
                <div className="relative h-44 overflow-hidden"><div className="h-full transition-transform duration-700 group-hover:scale-110"><Scene kind={p.scene} sky={p.sky} /></div>
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[13px] font-bold">{p.vibe}</span>
                </div>
                <div className="p-5">
                  <div className="flex items-baseline justify-between gap-2"><h2 className="font-round text-[24px] font-bold">{p.name}</h2><p className="text-[14px] text-mist">${p.price}/day</p></div>
                  <p className="mt-1 text-[15px] leading-relaxed text-mist">{p.blurb}</p>
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="text-[13px] font-bold text-mist">Best: {p.best}</span>
                    <button onClick={() => toggle(p)} className={`min-h-11 rounded-full px-5 font-round font-semibold transition-colors ${inTrip(p.id) ? 'bg-sun text-deep' : 'bg-deep text-white hover:bg-coral'}`}>
                      {inTrip(p.id) ? 'In your trip ✓' : 'Add to trip'}
                    </button>
                  </div>
                </div>
              </Reveal>
            ))}
            {!list.length && <p className="col-span-full rounded-3xl bg-white p-10 text-center text-mist">No places match. Try another vibe or word.</p>}
          </div>
          <p className="mt-6 text-[13px] text-mist">Prices are sample estimates per person per day.</p>
        </main>

        <aside id="trip" className="h-fit scroll-mt-6 rounded-[28px] bg-deep p-5 text-white lg:sticky lg:top-6">
          <h2 className="font-round text-[26px] font-bold">Your trip</h2>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <label className="text-[13px] text-white/70">Start date
              <input type="date" id="start" value={start} onChange={(e) => e.target.value && setStart(e.target.value)} className="mt-1 min-h-11 w-full rounded-xl bg-white/10 px-3 text-[16px] text-white [color-scheme:dark]" />
            </label>
            <div className="text-[13px] text-white/70">Travellers
              <div className="mt-1 flex min-h-11 items-center justify-between rounded-xl bg-white/10 px-1">
                <button onClick={() => setPeople(Math.max(1, people - 1))} className="grid size-9 place-items-center rounded-lg text-lg hover:bg-white/10" aria-label="Fewer travellers">−</button>
                <span className="text-[16px] font-bold text-white">{people}</span>
                <button onClick={() => setPeople(Math.min(12, people + 1))} className="grid size-9 place-items-center rounded-lg text-lg hover:bg-white/10" aria-label="More travellers">+</button>
              </div>
            </div>
          </div>

          <ol className="mt-5 space-y-3">
            {plan.map((p, i) => (
              <li key={p.id} className="flex gap-3 rounded-2xl bg-white/10 p-3 transition-colors hover:bg-white/15" style={{ animation: 'pop .45s both' }}>
                <div className="size-14 shrink-0 overflow-hidden rounded-xl"><Scene kind={p.scene} sky={p.sky} /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <p className="font-round text-[18px] font-semibold">{i + 1}. {p.name}</p>
                    <span className="flex">
                      <button onClick={() => move(i, -1)} disabled={!i} className="grid size-8 place-items-center rounded-lg hover:bg-white/10 disabled:opacity-30" aria-label={`Move ${p.name} earlier`}>↑</button>
                      <button onClick={() => move(i, 1)} disabled={i === plan.length - 1} className="grid size-8 place-items-center rounded-lg hover:bg-white/10 disabled:opacity-30" aria-label={`Move ${p.name} later`}>↓</button>
                    </span>
                  </div>
                  <p className="text-[13px] text-white/65">{nice(p.from)} to {nice(p.to)} · ${p.cost}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <button onClick={() => setDays(p.id, p.days - 1)} className="grid size-8 place-items-center rounded-lg bg-white/10" aria-label="Fewer days">−</button>
                    <span className="text-[14px] font-bold">{p.days} {p.days === 1 ? 'day' : 'days'}</span>
                    <button onClick={() => setDays(p.id, p.days + 1)} className="grid size-8 place-items-center rounded-lg bg-white/10" aria-label="More days">+</button>
                    <button onClick={() => toggle(p)} className="ml-auto text-[13px] text-coral underline">Remove</button>
                  </div>
                </div>
              </li>
            ))}
            {!plan.length && <li className="rounded-2xl border-2 border-dashed border-white/20 p-6 text-center text-white/65">Add a place to start planning.</li>}
          </ol>

          {plan.length > 1 && (
            <div className="mt-5 px-2" aria-hidden="true">
              <div className="relative h-10">
                <div className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-white/30" />
                {plan.map((p, i) => (
                  <span key={p.id} className="absolute top-1/2 grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-sun text-[11px] font-bold text-deep" style={{ left: `${(i / (plan.length - 1)) * 100}%` }}>{i + 1}</span>
                ))}
                <span className="absolute top-1/2 -translate-x-1/2 -translate-y-[130%] text-coral" style={{ animation: 'glide 4s ease-in-out infinite alternate' }}><Plane className="size-6 rotate-90" /></span>
              </div>
              <div className="flex justify-between text-[11px] text-white/60"><span>{plan[0].name}</span><span>{plan[plan.length - 1].name}</span></div>
            </div>
          )}

          <div className="mt-5 rounded-2xl bg-sun p-4 text-deep">
            <div className="flex items-end justify-between">
              <div><p className="text-[13px] font-bold">Total</p><p className="font-round text-[36px] font-bold leading-none">$<CountUp value={total} /></p></div>
              <p className="text-right text-[14px] font-bold">{totalDays} days<br />{people} {people === 1 ? 'traveller' : 'travellers'}</p>
            </div>
            {plan.length > 0 && <p className="mt-2 text-[13px]">{nice(plan[0].from)} to {nice(plan[plan.length - 1].to)}</p>}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button onClick={surprise} className="min-h-11 rounded-full bg-coral font-round font-semibold text-white transition-transform hover:-translate-y-0.5">Surprise me</button>
            <button onClick={copy} disabled={!plan.length} className="min-h-11 rounded-full border-2 border-white/30 font-round font-semibold transition-colors hover:bg-white/10 disabled:opacity-40">{copied || 'Copy itinerary'}</button>
          </div>
        </aside>
      </div>
      <a href={PORTFOLIO_URL} className="mx-auto mb-4 block w-fit rounded-full bg-deep px-5 py-2.5 font-round text-[14px] font-semibold text-white transition-transform hover:-translate-y-0.5">← Built by Nutsa · back to portfolio</a>
      <footer className="px-4 pb-10 text-center text-[14px] text-mist">Wander is a demo travel planner built with React and Tailwind CSS by Nutsa Razmadze.</footer>
    </>
  )
}
