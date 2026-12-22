import { useEffect, useMemo, useRef, useState } from 'react'
import { CATS, MONTHS, BUDGETS, monthData } from './data'
import Reveal from './Reveal'
import { PORTFOLIO_URL } from './config'

const fmt = (n) => (n < 0 ? '−' : '') + '$' + Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 0 })
const START = 3200 // opening balance in October

// Animates a number from its last value to the new one.
function CountUp({ value, format = fmt }) {
  const [v, setV] = useState(0)
  const from = useRef(0)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(value); return }
    const a = from.current, t0 = performance.now(), dur = 900
    let raf
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - (1 - k) ** 3
      setV(Math.round(a + (value - a) * e))
      if (k < 1) raf = requestAnimationFrame(step); else from.current = value
    }
    raf = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(raf); from.current = value }
  }, [value])
  return <>{format(v)}</>
}

function Ring({ pct, size = 132 }) {
  const r = 52, c = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className="-rotate-90" aria-hidden="true">
      <circle cx="60" cy="60" r={r} fill="none" stroke="#1f2a40" strokeWidth="12" />
      <circle cx="60" cy="60" r={r} fill="none" stroke="url(#ring)" strokeWidth="12" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, pct))} className="transition-[stroke-dashoffset] duration-[1200ms] ease-out" />
      <defs><linearGradient id="ring"><stop offset="0" stopColor="#34d399" /><stop offset="1" stopColor="#a78bfa" /></linearGradient></defs>
    </svg>
  )
}

function loadAdded() { try { return JSON.parse(localStorage.getItem('ledgerly-added')) || [] } catch { return [] } }

function Chart({ points, color = '#34d399' }) {
  const ref = useRef(null)
  const [w, setW] = useState(600)
  const [hover, setHover] = useState(null)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  const h = 300, pad = 8
  const min = Math.min(...points) * 0.97, max = Math.max(...points) * 1.02
  const x = (i) => pad + (i / (points.length - 1)) * (w - pad * 2)
  const y = (v) => h - 24 - ((v - min) / (max - min || 1)) * (h - 48)
  const line = points.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join('')
  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    const i = Math.round(((e.clientX - r.left - pad) / (w - pad * 2)) * (points.length - 1))
    setHover(Math.max(0, Math.min(points.length - 1, i)))
  }
  return (
    <div ref={ref} className="relative" onPointerMove={move} onPointerLeave={() => setHover(null)}>
      <svg width={w} height={h} className="block">
        <defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".35" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
        {[0.25, 0.5, 0.75].map((t) => <line key={t} x1="0" x2={w} y1={h * t} y2={h * t} stroke="#1f2a40" />)}
        <path d={`${line}L${x(points.length - 1)},${h - 24}L${x(0)},${h - 24}Z`} fill="url(#fill)" style={{ animation: 'fade 1.2s .3s both' }} />
        <path d={line} pathLength="1" strokeDasharray="1" fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" style={{ animation: 'draw 1.4s cubic-bezier(.4,0,.2,1) both' }} />
        {[0, Math.floor(points.length / 2), points.length - 1].map((i) => (
          <text key={i} x={x(i)} y={h - 4} fill="#8a96b3" fontSize="12" textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}>Day {i + 1}</text>
        ))}
        {hover !== null && <>
          <line x1={x(hover)} x2={x(hover)} y1="0" y2={h - 24} stroke="#8a96b3" strokeDasharray="3 4" />
          <circle cx={x(hover)} cy={y(points[hover])} r="5" fill={color} stroke="#0a0f1c" strokeWidth="2" />
        </>}
      </svg>
      {hover !== null && (
        <div className="pointer-events-none absolute top-0 rounded-lg border border-edge bg-night px-3 py-1.5 text-[13px]" style={{ left: Math.min(Math.max(x(hover) - 60, 0), w - 130) }}>
          Day {hover + 1} · <span className="font-mono text-mint">{fmt(points[hover])}</span>
        </div>
      )}
    </div>
  )
}

export default function App() {
  const [mi, setMi] = useState(2)
  const [added, setAdded] = useState(loadAdded)
  const [q, setQ] = useState('')
  const [cf, setCf] = useState('All')
  const [form, setForm] = useState({ name: '', amount: '', cat: 'Food', type: 'out' })
  useEffect(() => { try { localStorage.setItem('ledgerly-added', JSON.stringify(added)) } catch { /* ignore */ } }, [added])

  const months = useMemo(() => MONTHS.map((m, i) => [...monthData(m, i), ...added.filter((a) => a.month === m.key)]), [added])
  const opening = (i) => START + months.slice(0, i).flat().reduce((s, t) => s + t.amount, 0)
  const stats = (i) => {
    const tx = months[i]
    const income = tx.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0)
    const spend = -tx.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0)
    return { income, spend, balance: opening(i) + income - spend, rate: income ? Math.round(((income - spend) / income) * 100) : 0 }
  }
  const m = MONTHS[mi], cur = stats(mi), prev = mi ? stats(mi - 1) : null
  const tx = months[mi]

  const daily = useMemo(() => {
    let b = opening(mi)
    return Array.from({ length: m.days }, (_, d) => (b += tx.filter((t) => t.day === d + 1).reduce((s, t) => s + t.amount, 0)))
  }, [mi, months]) // eslint-disable-line

  const byCat = Object.keys(CATS).map((c) => [c, -tx.filter((t) => t.cat === c).reduce((s, t) => s + t.amount, 0)]).sort((a, b) => b[1] - a[1])
  const top = byCat[0][1] || 1
  const [grown, setGrown] = useState(false)
  useEffect(() => { setGrown(false); const t = setTimeout(() => setGrown(true), 60); return () => clearTimeout(t) }, [mi])
  const [goal, setGoal] = useState(() => { try { return +localStorage.getItem('ledgerly-goal') || 5000 } catch { return 5000 } })
  useEffect(() => { try { localStorage.setItem('ledgerly-goal', String(goal)) } catch { /* ignore */ } }, [goal])
  const saved = Math.max(0, cur.balance - START)
  const rows = tx.filter((t) => (cf === 'All' || t.cat === cf) && t.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.day - a.day)

  const submit = (e) => {
    e.preventDefault()
    const amt = Math.abs(parseFloat(form.amount))
    if (!form.name.trim() || !amt) return
    setAdded((a) => [...a, { id: `u${Date.now()}`, month: m.key, day: Math.min(m.days, 20), name: form.name.trim(), cat: form.type === 'in' ? 'Income' : form.cat, amount: form.type === 'in' ? amt : -amt }])
    setForm({ ...form, name: '', amount: '' })
  }

  const [showAll, setShowAll] = useState(false)
  const delta = (a, b, invert) => {
    if (b == null) return null
    const d = a - b, good = invert ? d <= 0 : d >= 0
    if (Math.round(d) === 0) return <span className="text-[13px] text-soft">Same as last month</span>
    return <span className={`text-[13px] ${good ? 'text-mint' : 'text-rose'}`}>{d >= 0 ? '▲' : '▼'} {fmt(Math.abs(d))} vs last month</span>
  }

  return (
    <div className="mx-auto flex max-w-[1400px] gap-6 p-4 sm:p-6">
      <aside className="sticky top-6 hidden h-[calc(100svh-48px)] w-56 shrink-0 flex-col rounded-2xl border border-edge bg-panel p-5 lg:flex">
        <p className="flex items-center gap-2 text-[20px] font-bold"><span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-mint to-violet font-bold text-night">L</span> Ledgerly</p>
        <nav className="mt-8 space-y-1 text-[15px]">
          <a href="#overview" className="block rounded-lg bg-edge px-3 py-2 font-medium">Overview</a>
          <a href="#spending" className="block rounded-lg px-3 py-2 text-soft hover:bg-edge/60">Spending</a>
          <a href="#transactions" className="block rounded-lg px-3 py-2 text-soft hover:bg-edge/60">Transactions</a>
        </nav>
        <p className="mt-auto text-[13px] leading-relaxed text-soft">Demo dashboard with sample data, built with React and Tailwind CSS by Nutsa Razmadze.</p>
      </aside>

      <main className="min-w-0 flex-1 space-y-5">
        <header id="overview" className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[14px] text-soft">{['Good night', 'Good morning', 'Good afternoon', 'Good evening'][Math.floor(new Date().getHours() / 6)]}, Nutsa</p>
            <h1 className="text-[clamp(26px,3vw,34px)] font-bold">You saved {cur.rate}% of your income in {m.label.split(' ')[0]}</h1>
          </div>
          <div className="flex rounded-xl border border-edge bg-panel p-1">
            {MONTHS.map((x, i) => (
              <button key={x.key} onClick={() => setMi(i)} aria-pressed={mi === i} className={`min-h-10 rounded-lg px-3 text-[14px] font-medium ${mi === i ? 'bg-mint text-night' : 'text-soft hover:text-white'}`}>{x.label.slice(0, 3)}</button>
            ))}
          </div>
        </header>

        <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {[
            ['Balance', <CountUp value={cur.balance} />, delta(cur.balance, prev?.balance)],
            ['Income', <CountUp value={cur.income} />, delta(cur.income, prev?.income)],
            ['Spending', <CountUp value={cur.spend} />, delta(cur.spend, prev?.spend, true)],
            ['Savings rate', <CountUp value={cur.rate} format={(n) => `${n}%`} />, prev && <span className="text-[13px] text-soft">{prev.rate}% last month</span>],
          ].map(([l, v, d], i) => (
            <Reveal key={l} delay={i * 90} className="panel p-5 transition-colors hover:border-mint/40">
              <p className="text-[14px] text-soft">{l}</p>
              <p className="mt-1 font-mono text-[clamp(22px,5vw,30px)] font-medium tracking-tight">{v}</p>
              <div className="mt-1 min-h-5">{d}</div>
            </Reveal>
          ))}
        </section>

        <section className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
          <div className="panel min-w-0 p-5">
            <div className="flex items-baseline justify-between"><h2 className="font-semibold">Balance through {m.label}</h2><span className="text-[13px] text-soft">hover the line</span></div>
            <div className="mt-4"><Chart key={mi} points={daily} /></div>
          </div>
          <div id="spending" className="panel p-5">
            <h2 className="font-semibold">Spending by category</h2>
            <ul className="mt-4 space-y-3.5">
              {byCat.map(([c, v], i) => {
                const lim = BUDGETS[c], over = v > lim
                return (
                  <li key={c}>
                    <div className="flex justify-between text-[14px]"><span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: CATS[c] }} />{c}</span><span className="font-mono">{fmt(v)} <span className="text-soft">/ {fmt(lim)}</span></span></div>
                    <div className="relative mt-1.5 h-2 rounded-full bg-edge">
                      <div className="h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: grown ? `${Math.min(100, (v / Math.max(top, lim)) * 100)}%` : 0, background: CATS[c], transitionDelay: `${i * 70}ms` }} />
                      <span className="absolute -top-1 h-4 w-0.5 rounded bg-white/60" style={{ left: `${Math.min(100, (lim / Math.max(top, lim)) * 100)}%` }} title="Budget" />
                    </div>
                    {over && <p className="mt-1 text-[12px] text-rose" style={{ animation: 'glow 2s infinite' }}>Over budget by {fmt(v - lim)}</p>}
                  </li>
                )
              })}
            </ul>
            <p className="mt-4 text-[12px] text-soft">White ticks mark each monthly budget.</p>
          </div>
        </section>

        <Reveal className="panel flex flex-wrap items-center gap-6 p-5">
          <div className="relative grid place-items-center">
            <Ring pct={saved / goal} />
            <span className="absolute font-mono text-[22px]">{Math.round(Math.min(1, saved / goal) * 100)}%</span>
          </div>
          <div className="min-w-[12em] flex-1">
            <p className="text-[14px] text-soft">Savings goal · summer trip</p>
            <p className="mt-1 font-mono text-[28px]"><CountUp value={saved} /> <span className="text-[18px] text-soft">of {fmt(goal)}</span></p>
            <p className="mt-1 text-[14px] text-soft">{saved >= goal ? 'Goal reached. Time to book!' : `${fmt(goal - saved)} to go, counted from your October balance.`}</p>
          </div>
          <label className="text-[13px] text-soft">Goal
            <span className="mt-1 flex gap-1">
              {[2000, 5000, 8000].map((g) => <button key={g} onClick={() => setGoal(g)} aria-pressed={goal === g} className={`min-h-10 rounded-lg px-3 font-mono text-[14px] ${goal === g ? 'bg-violet text-night' : 'border border-edge text-slate-200 hover:border-violet'}`}>{fmt(g)}</button>)}
            </span>
          </label>
        </Reveal>

        <section id="transactions" className="panel p-5">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="mr-auto font-semibold">Transactions <span className="text-soft">({rows.length})</span></h2>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search transactions" className="field w-full sm:w-48" />
            <select value={cf} onChange={(e) => setCf(e.target.value)} aria-label="Category" className="field">
              {['All', 'Income', ...Object.keys(CATS)].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>

          <form onSubmit={submit} className="mt-4 grid gap-2 rounded-xl border border-dashed border-edge p-3 sm:grid-cols-[1fr_120px_130px_130px_auto]">
            <input id="tx-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="New transaction" aria-label="Name" className="field" />
            <input id="tx-amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="Amount" inputMode="decimal" aria-label="Amount" className="field" />
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} aria-label="Type" className="field"><option value="out">Spending</option><option value="in">Income</option></select>
            <select value={form.cat} onChange={(e) => setForm({ ...form, cat: e.target.value })} aria-label="Category" className="field" disabled={form.type === 'in'}>{Object.keys(CATS).map((c) => <option key={c}>{c}</option>)}</select>
            <button className="min-h-11 rounded-xl bg-mint px-5 font-semibold text-night">Add</button>
          </form>

          <ul key={mi + cf} className="mt-3 divide-y divide-edge">
            {rows.slice(0, showAll ? rows.length : 8).map((t, i) => (
              <li key={t.id} className="flex items-center gap-3 py-3 transition-colors hover:bg-edge/30" style={{ animation: `rise .5s ${Math.min(i, 12) * 40}ms both` }}>
                <span className="grid size-10 shrink-0 place-items-center rounded-xl text-[14px] font-bold text-night" style={{ background: CATS[t.cat] || '#34d399' }}>{t.name[0]}</span>
                <div className="min-w-0 flex-1"><p className="truncate font-medium">{t.name}</p><p className="text-[13px] text-soft">{t.cat} · {m.label.split(' ')[0].slice(0, 3)} {t.day}</p></div>
                <span className={`font-mono ${t.amount > 0 ? 'text-mint' : ''}`}>{t.amount > 0 ? '+' : ''}{fmt(t.amount)}</span>
                {t.id.startsWith('u') && <button onClick={() => setAdded((a) => a.filter((x) => x.id !== t.id))} className="grid size-9 place-items-center rounded-lg text-soft hover:bg-edge" aria-label={`Delete ${t.name}`}>✕</button>}
              </li>
            ))}
            {!rows.length && <li className="py-8 text-center text-soft">No transactions match.</li>}
          </ul>
          {rows.length > 8 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="mt-2 w-full rounded-xl border border-edge py-3 text-[14px] font-medium text-soft transition-colors hover:border-mint hover:text-white">
              {showAll ? 'Show less' : `Show all ${rows.length} transactions`}
            </button>
          )}
        </section>
        <a href={PORTFOLIO_URL} className="mx-auto block w-fit rounded-full border border-edge px-4 py-2 text-[13px] text-soft transition-colors hover:border-mint hover:text-white">← Built by Nutsa · back to portfolio</a>
        <p className="pb-4 text-center text-[13px] text-soft lg:hidden">Demo dashboard with sample data, built with React and Tailwind CSS by Nutsa Razmadze.</p>
      </main>
    </div>
  )
}
