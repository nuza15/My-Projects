import { useEffect, useMemo, useRef, useState } from 'react'
import { MEALS, RECIPES } from './data'
import Dish from './Dish'
import Reveal from './Reveal'
import { PORTFOLIO_URL } from './config'

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* ignore */ } }

// 0.333 -> "1/3", 2.5 -> "2 1/2", 450 -> "450"
const FR = [[0, ''], [0.25, '1/4'], [0.333, '1/3'], [0.5, '1/2'], [0.667, '2/3'], [0.75, '3/4'], [1, '']]
function amount(q, unit) {
  if (q >= 20 || ['g', 'ml'].includes(unit)) { const step = q >= 100 ? 5 : 1; return String(Math.round(q / step) * step) }
  let whole = Math.floor(q)
  const [v, f] = FR.reduce((best, x) => (Math.abs(x[0] - (q - whole)) < Math.abs(best[0] - (q - whole)) ? x : best))
  if (v === 1) whole += 1
  return [whole || '', f].filter(Boolean).join(' ') || '0'
}
const line = (q, unit, name) => `${amount(q, unit)}${unit ? ` ${unit}` : ''} ${name}`.trim()

/* ---------- small pieces ---------- */
const Icon = ({ d, className = 'size-5', fill = 'none' }) => (
  <svg viewBox="0 0 24 24" className={className} fill={fill} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)
const P = {
  bookmark: 'M6.5 4h11v16l-5.5-4-5.5 4z',
  basket: 'M4 9h16l-1.6 10.2a2 2 0 0 1-2 1.8H7.6a2 2 0 0 1-2-1.8zM8.5 9l3.5-5 3.5 5',
  clock: 'M12 7v5l3 2M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z',
  x: 'M6 6l12 12M18 6 6 18',
  search: 'm20 20-4.5-4.5M10.5 17a6.5 6.5 0 1 1 0-13 6.5 6.5 0 0 1 0 13z',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  flame: 'M12 21c-4 0-7-2.8-7-6.6C5 10 9.5 8 9 3c3 1.6 6 5 6 8.5.8-.6 1.5-1.8 1.6-3.1C18.3 10 19 12.2 19 14.4 19 18.2 16 21 12 21z',
  copy: 'M9 9h10v11H9zM5 15V4h10',
}

function Logo() {
  return (
    <a href="#" className="flex items-center gap-2" aria-label="Saffron home">
      <svg viewBox="0 0 40 40" className="size-9 transition-transform duration-700 hover:rotate-[72deg]" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx="20" cy="10" rx="6" ry="10" fill="#f3b61f" stroke="#1d1a16" strokeWidth="2" transform={`rotate(${i * 72} 20 20)`} />)}
        <circle cx="20" cy="20" r="5" fill="#e4572e" stroke="#1d1a16" strokeWidth="2" />
      </svg>
      <span className="font-serif text-[28px] leading-none">Saffron</span>
    </a>
  )
}

function Toast({ msg }) {
  return msg ? <div role="status" className="fixed bottom-20 left-1/2 z-[70] -translate-x-1/2 animate-[pop-in_.3s_both] rounded-full bg-ink px-5 py-3 text-sm font-medium text-paper shadow-xl">{msg}</div> : null
}

const WORDS = ['cosy', 'cheesy', 'quick', 'green', 'sweet']
function Rotator() {
  const [i, setI] = useState(0)
  const [w, setW] = useState(null)
  const word = useRef(null)
  useEffect(() => { const t = setInterval(() => setI((n) => (n + 1) % WORDS.length), 2200); return () => clearInterval(t) }, [])
  useEffect(() => { if (word.current) setW(word.current.offsetWidth) }, [i])
  return (
    <span className="relative inline-block overflow-hidden align-bottom transition-[width] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]" style={{ width: w ?? 'auto' }}>
      <span ref={word} key={i} className="inline-block animate-[word-in_.6s_cubic-bezier(.2,.8,.2,1)_both] whitespace-nowrap pr-[.08em] italic text-tomato">{WORDS[i]}</span>
      <svg viewBox="0 0 200 20" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-3 w-full text-mustard" aria-hidden="true"><path key={i} d="M2 14C50 4 150 4 198 12" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" className="animate-[draw_.8s_.2s_ease-out_both] [stroke-dasharray:220]" /></svg>
    </span>
  )
}

/* ---------- recipe card ---------- */
function Card({ r, saved, onSave, onOpen, i }) {
  return (
    <Reveal as="article" delay={(i % 3) * 80} className="group relative">
      <button type="button" onClick={onOpen} className="block w-full text-left">
        <div className="relative overflow-hidden rounded-[28px] border-2 border-ink bg-cream shadow-[6px_6px_0_var(--color-ink)] transition-[transform,box-shadow] duration-300 group-hover:-translate-y-1 group-hover:shadow-[10px_10px_0_var(--color-ink)]">
          <div className="relative grid aspect-[5/4] place-items-center overflow-hidden" style={{ background: `radial-gradient(circle at 50% 60%, ${r.art.b}, ${r.art.a}33 70%)` }}>
            <Dish art={r.art} className="w-[70%] transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:rotate-[8deg] group-hover:scale-110" />
            <span className="absolute left-4 top-4 rotate-[-6deg] rounded-full border-2 border-ink bg-paper px-3 py-1 text-xs font-semibold uppercase tracking-wider">{r.meal}</span>
            {r.origin === 'Georgia' && <span className="absolute bottom-4 left-4 rounded-full bg-ink px-3 py-1 text-xs font-medium text-paper">From Georgia</span>}
          </div>
          <div className="border-t-2 border-dashed border-ink/40 p-5">
            <h3 className="font-serif text-[26px] leading-tight">{r.title}</h3>
            <p className="mt-1.5 line-clamp-2 text-[15px] text-ink/70">{r.blurb}</p>
            <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium">
              <span className="flex items-center gap-1.5"><Icon d={P.clock} className="size-4" />{r.time} min</span>
              <span className="flex items-center gap-1.5"><Icon d={P.flame} className="size-4" />{r.level}</span>
              <span className={r.diet === 'Vegan' ? 'text-basil' : 'text-ink/60'}>{r.diet}</span>
            </p>
          </div>
        </div>
      </button>
      <button type="button" onClick={onSave} aria-pressed={saved} aria-label={saved ? `Unsave ${r.title}` : `Save ${r.title}`}
        className={`absolute right-4 top-4 grid size-11 place-items-center rounded-full border-2 border-ink transition-all duration-300 hover:scale-110 ${saved ? 'bg-tomato text-paper' : 'bg-paper'}`}>
        <span key={String(saved)} className={saved ? 'animate-[pop_.4s_ease-out]' : ''}><Icon d={P.bookmark} fill={saved ? 'currentColor' : 'none'} /></span>
      </button>
    </Reveal>
  )
}

/* ---------- timer ring for cook mode ---------- */
function chime() {
  try {
    const ctx = new AudioContext()
    ;[660, 880, 1320].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain()
      o.frequency.value = f; o.type = 'sine'
      const t = ctx.currentTime + i * 0.18
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6)
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.65)
    })
  } catch { /* no audio */ }
}

function Timer({ minutes }) {
  const total = minutes * 60
  const [left, setLeft] = useState(total)
  const [run, setRun] = useState(false)
  useEffect(() => {
    if (!run) return
    const t = setInterval(() => setLeft((l) => {
      if (l <= 1) { clearInterval(t); setRun(false); chime(); return 0 }
      return l - 1
    }), 1000)
    return () => clearInterval(t)
  }, [run])
  const C = 2 * Math.PI * 54, done = left === 0
  return (
    <div className="flex items-center gap-5">
      <div className={`relative size-32 shrink-0 ${done ? 'animate-[shake_.5s_ease-in-out_3]' : ''}`}>
        <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeOpacity=".2" strokeWidth="8" />
          <circle cx="60" cy="60" r="54" fill="none" stroke="var(--color-mustard)" strokeWidth="8" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - left / total)} className="transition-[stroke-dashoffset] duration-1000 ease-linear" />
        </svg>
        <span className="absolute inset-0 grid place-items-center font-serif text-3xl tabular-nums" aria-live="polite">{done ? 'Done' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}</span>
      </div>
      <div className="flex flex-col gap-2">
        <button type="button" onClick={() => (done ? (setLeft(total), setRun(true)) : setRun((r) => !r))} className="btn bg-mustard text-ink">{done ? 'Again' : run ? 'Pause' : left < total ? 'Resume' : `Start ${minutes} min timer`}</button>
        {left < total && !done && <button type="button" onClick={() => { setRun(false); setLeft(total) }} className="text-left text-sm underline underline-offset-4 opacity-70 hover:opacity-100">Reset</button>}
      </div>
    </div>
  )
}

function CookMode({ r, onClose }) {
  const [s, setS] = useState(0)
  const n = r.steps.length, finished = s === n
  useEffect(() => {
    let lock
    navigator.wakeLock?.request('screen').then((l) => { lock = l }).catch(() => {})
    const onKey = (e) => {
      if (e.key === 'ArrowRight') setS((x) => Math.min(n, x + 1))
      if (e.key === 'ArrowLeft') setS((x) => Math.max(0, x - 1))
      if (e.key === 'Escape') onClose()
    }
    addEventListener('keydown', onKey)
    return () => { removeEventListener('keydown', onKey); lock?.release?.() }
  }, [n, onClose])
  const step = r.steps[s]
  return (
    <div role="dialog" aria-modal="true" aria-label={`Cook mode: ${r.title}`} className="fixed inset-0 z-[60] flex animate-[sheet-up_.5s_cubic-bezier(.2,.8,.2,1)_both] flex-col bg-tomato text-paper">
      <div className="h-1.5 bg-ink/20"><div className="h-full bg-mustard transition-[width] duration-500" style={{ width: `${(s / n) * 100}%` }} /></div>
      <div className="mx-auto flex w-full max-w-[980px] items-center justify-between px-5 py-4">
        <p className="font-medium">{r.title}</p>
        <button type="button" onClick={onClose} className="flex items-center gap-1.5 rounded-full border-2 border-paper/60 px-4 py-2 text-sm font-semibold hover:bg-paper hover:text-tomato">Exit <Icon d={P.x} className="size-4" /></button>
      </div>
      <div className="mx-auto flex w-full max-w-[980px] flex-1 flex-col justify-center px-5">
        {finished ? (
          <div className="animate-[pop-in_.5s_both] text-center">
            <Dish art={r.art} className="mx-auto w-48 animate-[bob_3s_ease-in-out_infinite]" />
            <p className="mt-4 font-serif text-[clamp(48px,9vw,110px)] leading-none">Enjoy it!</p>
            <p className="mt-3 text-lg opacity-80">You cooked {r.title.toLowerCase()}. Nice work.</p>
            <button type="button" onClick={onClose} className="btn mt-8 bg-paper text-tomato">Back to the recipe</button>
          </div>
        ) : (
          <div key={s} className="animate-[step-in_.45s_cubic-bezier(.2,.8,.2,1)_both]">
            <p className="font-serif text-[clamp(80px,14vw,180px)] leading-[.8] text-mustard">{String(s + 1).padStart(2, '0')}<span className="text-[.3em] text-paper/60"> / {String(n).padStart(2, '0')}</span></p>
            <p className="mt-6 max-w-[820px] text-[clamp(24px,3.6vw,40px)] font-medium leading-[1.2]">{step.t}</p>
            {step.min && <div className="mt-8"><Timer key={s} minutes={step.min} /></div>}
          </div>
        )}
      </div>
      <div className="mx-auto flex w-full max-w-[980px] items-center justify-between gap-3 px-5 pb-6 pt-4">
        <button type="button" disabled={s === 0} onClick={() => setS((x) => x - 1)} className="btn border-2 border-paper/60 disabled:opacity-30"><Icon d={P.left} /> Back</button>
        {!finished && <button type="button" onClick={() => setS((x) => x + 1)} className="btn bg-paper text-tomato">{s === n - 1 ? 'Finish' : 'Next step'} <Icon d={P.right} /></button>}
      </div>
    </div>
  )
}

/* ---------- recipe sheet ---------- */
function Recipe({ r, saved, onSave, onClose, onAddList, onCook }) {
  const [serves, setServes] = useState(r.serves)
  const [got, setGot] = useState([])
  const k = serves / r.serves
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !document.querySelector('[aria-label^="Cook mode"]') && onClose()
    addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <article role="dialog" aria-modal="true" aria-label={r.title} onClick={(e) => e.stopPropagation()}
        className="relative grid max-h-[94dvh] w-full max-w-[1080px] animate-[sheet-up_.5s_cubic-bezier(.2,.8,.2,1)_both] overflow-y-auto rounded-t-[32px] border-2 border-ink bg-paper sm:rounded-[32px] md:grid-cols-[.9fr_1.1fr]">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-full border-2 border-ink bg-paper hover:bg-ink hover:text-paper"><Icon d={P.x} /></button>
        <div className="relative grid place-items-center p-8 md:sticky md:top-0 md:h-full md:max-h-[94dvh]" style={{ background: `radial-gradient(circle at 50% 55%, ${r.art.b}, ${r.art.a}44 75%)` }}>
          <Dish art={r.art} className="w-[78%] max-w-[360px] animate-[bob_4s_ease-in-out_infinite]" />
          <span className="absolute bottom-6 left-6 rotate-[-4deg] rounded-full border-2 border-ink bg-mustard px-4 py-1.5 text-sm font-semibold">{r.origin}</span>
        </div>
        <div className="p-6 sm:p-9">
          <p className="text-sm font-semibold uppercase tracking-[.16em] text-tomato">{r.meal} · {r.diet}</p>
          <h2 className="mt-2 pr-10 font-serif text-[clamp(38px,5vw,60px)] leading-[.95]">{r.title}</h2>
          <p className="mt-3 text-lg text-ink/75">{r.blurb}</p>
          <div className="mt-5 flex flex-wrap gap-2 text-sm font-medium">
            <span className="flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1"><Icon d={P.clock} className="size-4" />{r.time} min</span>
            <span className="flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1"><Icon d={P.flame} className="size-4" />{r.level}</span>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink pt-5">
            <h3 className="font-serif text-3xl">Ingredients</h3>
            <div className="flex items-center rounded-full border-2 border-ink" role="group" aria-label="Servings">
              <button type="button" onClick={() => setServes((s) => Math.max(1, s - 1))} className="grid size-10 place-items-center rounded-full text-xl hover:bg-ink hover:text-paper" aria-label="Fewer servings">−</button>
              <span key={serves} className="w-24 animate-[pop_.3s_ease-out] text-center text-sm font-semibold" aria-live="polite">{serves} {serves === 1 ? 'person' : 'people'}</span>
              <button type="button" onClick={() => setServes((s) => Math.min(12, s + 1))} className="grid size-10 place-items-center rounded-full text-xl hover:bg-ink hover:text-paper" aria-label="More servings">+</button>
            </div>
          </div>
          <ul className="mt-4 grid gap-1 sm:grid-cols-2">
            {r.ing.map(([q, u, name], i) => {
              const on = got.includes(i)
              return (
                <li key={i}>
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl px-2 py-2 hover:bg-cream">
                    <input type="checkbox" checked={on} onChange={() => setGot((g) => (on ? g.filter((x) => x !== i) : [...g, i]))} className="peer sr-only" />
                    <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border-2 border-ink transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-tomato ${on ? 'bg-basil text-paper' : ''}`}>{on && <Icon d={P.check} className="size-3.5 animate-[pop_.3s]" />}</span>
                    <span className={`relative transition-opacity ${on ? 'opacity-45' : ''}`}>
                      <b className="font-semibold">{amount(q * k, u)}{u ? ` ${u}` : ''}</b> {name}
                      <span className={`absolute left-0 top-1/2 h-0.5 bg-ink transition-[width] duration-300 ${on ? 'w-full' : 'w-0'}`} />
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>

          <h3 className="mt-8 border-t-2 border-ink pt-5 font-serif text-3xl">Method</h3>
          <ol className="mt-4 grid gap-4">
            {r.steps.map((s, i) => (
              <li key={i} className="grid grid-cols-[44px_1fr] gap-3">
                <span className="font-serif text-3xl leading-none text-tomato">{i + 1}</span>
                <p>{s.t}{s.min && <span className="ml-2 whitespace-nowrap rounded-full bg-mustard/40 px-2 py-0.5 text-sm font-medium">{s.min} min</span>}</p>
              </li>
            ))}
          </ol>

          <div className="sticky bottom-0 -mx-6 mt-8 flex flex-wrap gap-2 border-t-2 border-ink bg-paper/95 px-6 py-4 backdrop-blur sm:-mx-9 sm:px-9">
            <button type="button" onClick={onCook} className="btn bg-tomato text-paper"><Icon d={P.flame} /> Start cook mode</button>
            <button type="button" onClick={() => onAddList(r, k)} className="btn border-2 border-ink"><Icon d={P.basket} /> Add to list</button>
            <button type="button" onClick={onSave} aria-pressed={saved} className={`btn border-2 border-ink ${saved ? 'bg-ink text-paper' : ''}`}><Icon d={P.bookmark} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved' : 'Save'}</button>
          </div>
        </div>
      </article>
    </div>
  )
}

/* ---------- shopping list ---------- */
function ListDrawer({ open, items, setItems, onClose, toast }) {
  const copy = async () => {
    const text = items.map((x) => `${x.done ? '[x]' : '[ ]'} ${line(x.q, x.u, x.name)}`).join('\n')
    try { await navigator.clipboard.writeText(text); toast('Copied the list') } catch { toast('Could not copy') }
  }
  return (
    <>
      <div onClick={onClose} className={`fixed inset-0 z-40 bg-ink/40 transition-opacity duration-300 ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`} />
      <aside aria-label="Shopping list" aria-hidden={!open} className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-[420px] flex-col border-l-2 border-ink bg-cream transition-[transform,visibility] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${open ? 'visible translate-x-0' : 'invisible translate-x-full'}`}>
        <div className="flex items-center justify-between border-b-2 border-ink p-5">
          <h2 className="font-serif text-3xl">Shopping list</h2>
          <button type="button" onClick={onClose} aria-label="Close list" className="grid size-10 place-items-center rounded-full border-2 border-ink hover:bg-ink hover:text-paper"><Icon d={P.x} /></button>
        </div>
        <ul className="flex-1 overflow-y-auto p-3">
          {items.map((x, i) => (
            <li key={x.key} className="group flex animate-[slide-in_.35s_both] items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-paper" style={{ animationDelay: `${i * 30}ms` }}>
              <button type="button" onClick={() => setItems((l) => l.map((y) => (y.key === x.key ? { ...y, done: !y.done } : y)))} aria-pressed={x.done} aria-label={`Got ${x.name}`} className={`grid size-6 place-items-center rounded-md border-2 border-ink ${x.done ? 'bg-basil text-paper' : ''}`}>{x.done && <Icon d={P.check} className="size-4" />}</button>
              <span className={`flex-1 ${x.done ? 'text-ink/40 line-through' : ''}`}><b className="font-semibold">{amount(x.q, x.u)}{x.u ? ` ${x.u}` : ''}</b> {x.name}</span>
              <button type="button" onClick={() => setItems((l) => l.filter((y) => y.key !== x.key))} aria-label={`Remove ${x.name}`} className="opacity-40 hover:opacity-100 sm:opacity-0 sm:group-hover:opacity-60"><Icon d={P.x} className="size-4" /></button>
            </li>
          ))}
          {!items.length && (
            <li className="grid place-items-center px-6 py-16 text-center text-ink/60">
              <Icon d={P.basket} className="size-12 opacity-40" />
              <p className="mt-3">Your list is empty. Open a recipe and tap “Add to list”.</p>
            </li>
          )}
        </ul>
        {!!items.length && (
          <div className="flex gap-2 border-t-2 border-ink p-4">
            <button type="button" onClick={copy} className="btn flex-1 bg-ink text-paper"><Icon d={P.copy} /> Copy</button>
            <button type="button" onClick={() => setItems([])} className="btn border-2 border-ink">Clear</button>
          </div>
        )}
      </aside>
    </>
  )
}

export default function App() {
  const [meal, setMeal] = useState('All')
  const [vegan, setVegan] = useState(false)
  const [maxTime, setMaxTime] = useState(75)
  const [q, setQ] = useState('')
  const [onlySaved, setOnlySaved] = useState(false)
  const [saved, setSaved] = useState(() => load('saffron-saved', ['khachapuri']))
  const [items, setItems] = useState(() => load('saffron-list', []))
  const [open, setOpen] = useState(null)
  const [cook, setCook] = useState(false)
  const [listOpen, setListOpen] = useState(false)
  const [msg, setMsg] = useState('')
  const [bump, setBump] = useState(0)
  const timer = useRef()

  useEffect(() => save('saffron-saved', saved), [saved])
  useEffect(() => save('saffron-list', items), [items])

  const toast = (m) => { setMsg(m); clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(''), 2200) }
  const toggleSave = (id) => setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  const list = useMemo(() => RECIPES.filter((r) =>
    (meal === 'All' || r.meal === meal) && (!vegan || r.diet === 'Vegan') && r.time <= maxTime &&
    (!onlySaved || saved.includes(r.id)) &&
    `${r.title} ${r.blurb} ${r.ing.map((x) => x[2]).join(' ')} ${r.origin}`.toLowerCase().includes(q.trim().toLowerCase())), [meal, vegan, maxTime, q, onlySaved, saved])

  const addList = (r, k) => {
    setItems((l) => {
      const next = [...l]
      r.ing.forEach(([qq, u, name]) => {
        const key = `${name}|${u}`
        const found = next.find((x) => x.key === key)
        if (found) found.q += qq * k
        else next.push({ key, q: qq * k, u, name, done: false })
      })
      return next.map((x) => ({ ...x }))
    })
    setBump((b) => b + 1)
    toast(`Added ${r.ing.length} ingredients to your list`)
  }

  const cur = RECIPES.find((r) => r.id === open)
  const listCount = items.filter((x) => !x.done).length

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b-2 border-ink bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Logo />
          <nav className="flex items-center gap-2">
            <button type="button" onClick={() => { setOnlySaved((v) => !v); document.getElementById('recipes')?.scrollIntoView({ behavior: 'smooth' }) }} aria-pressed={onlySaved}
              className={`flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-2 text-sm font-semibold transition-colors ${onlySaved ? 'bg-ink text-paper' : 'hover:bg-cream'}`}>
              <Icon d={P.bookmark} className="size-4" /><span className="hidden sm:inline">Saved</span> {saved.length}
            </button>
            <button type="button" onClick={() => setListOpen(true)} className="relative flex items-center gap-1.5 rounded-full border-2 border-ink bg-mustard px-3 py-2 text-sm font-semibold transition-transform hover:-translate-y-0.5">
              <Icon d={P.basket} className="size-4" /><span className="hidden sm:inline">List</span>
              <span key={bump} className={`grid min-w-5 place-items-center rounded-full bg-ink px-1 text-xs text-paper ${bump ? 'animate-[pop_.4s_ease-out]' : ''}`}>{listCount}</span>
            </button>
          </nav>
        </div>
      </header>

      {/* hero */}
      <section className="relative mx-auto grid max-w-[1240px] items-center gap-8 overflow-hidden px-4 pb-14 pt-12 sm:px-6 md:grid-cols-[1.2fr_1fr] md:pt-20">
        <div>
          <p className="animate-[fade-up_.7s_both] text-sm font-semibold uppercase tracking-[.2em] text-tomato">A little kitchen of {RECIPES.length} recipes</p>
          <h1 className="mt-4 animate-[fade-up_.8s_.1s_both] font-serif text-[clamp(52px,8.4vw,112px)] leading-[.92] tracking-[-.01em]">
            Something <Rotator /> for tonight.
          </h1>
          <p className="mt-6 max-w-[520px] animate-[fade-up_.8s_.2s_both] text-lg text-ink/75">Georgian favourites and weeknight staples. Scale any recipe, tick off ingredients, build a shopping list and cook step by step with timers.</p>
          <label className="mt-8 flex max-w-[520px] animate-[fade-up_.8s_.3s_both] items-center gap-3 rounded-full border-2 border-ink bg-cream px-5 py-3.5 shadow-[5px_5px_0_var(--color-ink)] focus-within:shadow-[5px_5px_0_var(--color-tomato)]">
            <Icon d={P.search} className="size-5 shrink-0" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “walnut”, “eggs” or “Georgia”" className="w-full bg-transparent text-[17px] outline-none placeholder:text-ink/45" aria-label="Search recipes" />
            {q && <button type="button" onClick={() => setQ('')} aria-label="Clear search"><Icon d={P.x} className="size-4" /></button>}
          </label>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-[460px]" aria-hidden="true">
          <div className="absolute inset-[8%] rounded-full bg-mustard/50" />
          <div className="absolute inset-0 animate-[spin-slow_60s_linear_infinite]">
            <svg viewBox="0 0 200 200" className="size-full"><defs><path id="ring" d="M100 100m-88 0a88 88 0 1 1 176 0a88 88 0 1 1-176 0" /></defs>
              <text fontSize="11" fontWeight="600" letterSpacing="4" fill="#1d1a16"><textPath href="#ring">COOK · SHARE · REPEAT · TBILISI KITCHEN · COOK · SHARE · REPEAT ·</textPath></text></svg>
          </div>
          <Dish art={RECIPES[0].art} className="absolute inset-[14%] animate-[bob_5s_ease-in-out_infinite]" />
          <Dish art={RECIPES[3].art} steam={false} className="absolute -left-2 bottom-0 w-[38%] animate-[bob_6s_.8s_ease-in-out_infinite] drop-shadow-xl" />
          <Dish art={RECIPES[7].art} steam={false} className="absolute -right-2 top-2 w-[34%] rotate-12 animate-[bob_5.5s_.4s_ease-in-out_infinite] drop-shadow-xl" />
        </div>
      </section>

      {/* filters */}
      <section id="recipes" className="sticky top-[66px] z-20 border-y-2 border-ink bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-2 px-4 py-3 sm:px-6">
          <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 py-1" role="group" aria-label="Meal">
            {MEALS.map((m) => (
              <button key={m} type="button" onClick={() => setMeal(m)} aria-pressed={meal === m}
                className={`shrink-0 rounded-full border-2 border-ink px-4 py-1.5 text-sm font-semibold transition-all ${meal === m ? 'bg-tomato text-paper shadow-[3px_3px_0_var(--color-ink)]' : 'bg-paper hover:-translate-y-0.5'}`}>{m}</button>
            ))}
          </div>
          <button type="button" onClick={() => setVegan((v) => !v)} aria-pressed={vegan} className={`shrink-0 rounded-full border-2 border-ink px-4 py-1.5 text-sm font-semibold transition-colors ${vegan ? 'bg-basil text-paper' : 'bg-paper'}`}>Vegan only</button>
          <label className="ml-auto flex items-center gap-3 text-sm font-semibold">
            <span className="whitespace-nowrap">Under {maxTime} min</span>
            <input type="range" min="10" max="75" step="5" value={maxTime} onChange={(e) => setMaxTime(+e.target.value)} className="w-32 accent-tomato" />
          </label>
        </div>
      </section>

      <main className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6">
        <p className="mb-6 text-sm font-medium text-ink/60" aria-live="polite">{list.length} {list.length === 1 ? 'recipe' : 'recipes'}{onlySaved ? ' saved' : ''}</p>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((r, i) => <Card key={r.id} r={r} i={i} saved={saved.includes(r.id)} onSave={() => toggleSave(r.id)} onOpen={() => setOpen(r.id)} />)}
        </div>
        {!list.length && (
          <div className="grid place-items-center rounded-[28px] border-2 border-dashed border-ink/40 px-6 py-20 text-center">
            <p className="font-serif text-4xl">Nothing in the pot.</p>
            <p className="mt-2 text-ink/60">Try fewer filters or a different word.</p>
            <button type="button" onClick={() => { setMeal('All'); setVegan(false); setMaxTime(75); setQ(''); setOnlySaved(false) }} className="btn mt-6 bg-ink text-paper">Reset filters</button>
          </div>
        )}
      </main>

      <footer className="border-t-2 border-ink bg-ink text-paper">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6">
          <p className="max-w-[640px] text-sm opacity-80">Saffron is a demo recipe site built with React and Tailwind CSS by Nutsa Razmadze. Recipes are simplified for the demo.</p>
          <a href={PORTFOLIO_URL} className="btn bg-mustard text-ink">← Built by Nutsa · Portfolio</a>
        </div>
      </footer>

      {cur && <Recipe key={cur.id} r={cur} saved={saved.includes(cur.id)} onSave={() => toggleSave(cur.id)} onClose={() => setOpen(null)} onAddList={addList} onCook={() => setCook(true)} />}
      {cur && cook && <CookMode r={cur} onClose={() => setCook(false)} />}
      <ListDrawer open={listOpen} items={items} setItems={setItems} onClose={() => setListOpen(false)} toast={toast} />
      <Toast msg={msg} />
    </div>
  )
}
