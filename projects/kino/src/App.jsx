import { useEffect, useMemo, useRef, useState } from 'react'
import { FILMS, PRICE, ROWS, SEATS, SNACKS, TIMES } from './data'
import Poster from './Poster'
import Reveal from './Reveal'
import { PORTFOLIO_URL } from './config'

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* ignore */ } }
const gel = (n) => `${n.toFixed(0)} ₾`
const hrs = (m) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`
const GENRES = ['All', ...new Set(FILMS.map((f) => f.genre))]

function hash(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return h >>> 0 }
function takenSeats(key) {
  let s = hash(key)
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
  const set = new Set()
  const n = 22 + Math.floor(rnd() * 26)
  while (set.size < n) set.add(`${ROWS[Math.floor(rnd() * ROWS.length)]}${1 + Math.floor(rnd() * SEATS)}`)
  return set
}
function days() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() + i * 864e5)
    return { key: d.toISOString().slice(0, 10), wd: i === 0 ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'short' }), day: d.getDate(), mon: d.toLocaleDateString('en-GB', { month: 'short' }) }
  })
}
const pastTime = (dayIdx, t) => { if (dayIdx > 0) return false; const [h, m] = t.split(':').map(Number); const n = new Date(); return h * 60 + m < n.getHours() * 60 + n.getMinutes() + 15 }

function Stars({ value }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-bold text-gold" aria-label={`Rated ${value} out of 5`}>
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2 6.4 20.2l1.1-6.3L2.9 9.5l6.3-.9z" fill="currentColor" /></svg>{value.toFixed(1)}
    </span>
  )
}

function SnackArt({ kind }) {
  const box = (fill) => <path d="M14 22h36l-4 34H18z" fill={fill} stroke="#1a0710" strokeWidth="2" />
  return (
    <svg viewBox="0 0 64 64" className="size-14" aria-hidden="true">
      {kind === 'pop' && <>{box('#f6ead8')}{[16, 24, 32, 40, 48].map((x, i) => <circle key={x} cx={x} cy={20 - (i % 2) * 4} r="6" fill="#fff6d8" stroke="#1a0710" strokeWidth="1.5" />)}{[22, 32, 42].map((x) => <rect key={x} x={x - 2} y="26" width="4" height="28" fill="#a3122e" />)}</>}
      {kind === 'pop2' && <>{box('#e8b04a')}{[16, 24, 32, 40, 48].map((x, i) => <circle key={x} cx={x} cy={20 - (i % 2) * 4} r="6" fill="#d98a2b" stroke="#1a0710" strokeWidth="1.5" />)}</>}
      {kind === 'cup' && <><path d="M18 18h28l-3 38H21z" fill="#ffd23f" stroke="#1a0710" strokeWidth="2" /><rect x="15" y="13" width="34" height="6" rx="2" fill="#f6ead8" stroke="#1a0710" strokeWidth="2" /><path d="M36 13 42 3" stroke="#a3122e" strokeWidth="3" strokeLinecap="round" /></>}
      {kind === 'nachos' && <><path d="M8 40h48l-6 16H14z" fill="#a3122e" stroke="#1a0710" strokeWidth="2" />{[[14, 40, 24, 22, 32, 40], [26, 40, 36, 18, 44, 40], [38, 40, 48, 24, 54, 40]].map((p, i) => <path key={i} d={`M${p[0]} ${p[1]} L${p[2]} ${p[3]} L${p[4]} ${p[5]}z`} fill="#f6c24a" stroke="#1a0710" strokeWidth="1.5" />)}<ellipse cx="32" cy="38" rx="14" ry="4" fill="#ffd23f" /></>}
    </svg>
  )
}

/* ---------- the booking sheet ---------- */
const STEPS = ['Showtime', 'Seats', 'Snacks', 'Confirm']

function Booking({ film, onClose, onBooked }) {
  const DAYS = useMemo(days, [])
  const [step, setStep] = useState(0)
  const [day, setDay] = useState(0)
  const [time, setTime] = useState(() => TIMES.find((t) => !pastTime(0, t)) ?? null)
  const [format, setFormat] = useState(film.formats[0])
  const [seats, setSeats] = useState([])
  const [snacks, setSnacks] = useState({})
  const [name, setName] = useState('')
  const [ticket, setTicket] = useState(null)
  const taken = useMemo(() => takenSeats(`${film.id}${DAYS[day].key}${time}`), [film.id, DAYS, day, time])

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [onClose])
  useEffect(() => { setSeats([]) }, [day, time])
  useEffect(() => { if (day === 0 && time && pastTime(0, time)) setTime(null) }, [day, time])

  const vip = (s) => s.startsWith('H')
  const seatPrice = (s) => (vip(s) ? PRICE.vip : PRICE.std) + PRICE.extra[format]
  const seatTotal = seats.reduce((a, s) => a + seatPrice(s), 0)
  const snackTotal = SNACKS.reduce((a, s) => a + (snacks[s.id] || 0) * s.price, 0)
  const total = seatTotal + snackTotal
  const canNext = [!!time, seats.length > 0, true, name.trim().length > 1][step]

  const toggleSeat = (id) => setSeats((l) => (l.includes(id) ? l.filter((x) => x !== id) : l.length >= 8 ? l : [...l, id].sort()))
  const confirm = () => {
    const t = { id: `K${String(hash(Date.now() + name) % 900000 + 100000)}`, film: film.id, title: film.title, date: `${DAYS[day].wd === 'Today' ? 'Today' : DAYS[day].wd}, ${DAYS[day].day} ${DAYS[day].mon}`, time, format, seats, snacks, name: name.trim(), total, hall: 1 + (hash(film.id) % 6) }
    setTicket(t)
    onBooked(t)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-5" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={`Book ${film.title}`} onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[96dvh] w-full max-w-[980px] animate-[sheet_.45s_cubic-bezier(.2,.8,.2,1)_both] flex-col overflow-hidden rounded-t-[28px] border border-gold/30 bg-velvet-2 sm:rounded-[28px]">
        {/* head */}
        <div className="flex items-center gap-4 border-b border-cream/10 p-4 sm:p-5">
          <Poster f={film} title={false} className="h-16 w-11 shrink-0 rounded-md" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-deco text-2xl">{film.title}</p>
            <p className="text-sm text-dim">{film.genre} · {hrs(film.mins)} · {film.age}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded-full border border-cream/20 text-2xl hover:border-gold hover:text-gold">×</button>
        </div>
        {!ticket && (
          <ol className="flex gap-1 px-4 pt-4 sm:px-5" aria-label="Steps">
            {STEPS.map((s, i) => (
              <li key={s} className="flex-1">
                <div className={`h-1 rounded-full transition-colors duration-500 ${i <= step ? 'bg-gold' : 'bg-cream/15'}`} />
                <p className={`mt-1.5 text-xs font-bold uppercase tracking-wider ${i === step ? 'text-gold' : 'text-dim'}`}>{s}</p>
              </li>
            ))}
          </ol>
        )}

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {ticket ? (
            <TicketView t={ticket} film={film} />
          ) : (
            <div key={step} className="animate-[slide_.35s_cubic-bezier(.2,.8,.2,1)_both]">
              {step === 0 && (
                <div>
                  <p className="text-sm font-bold text-dim">Day</p>
                  <div className="-mx-1 mt-2 flex gap-2 overflow-x-auto px-1 pb-2">
                    {DAYS.map((d, i) => (
                      <button key={d.key} type="button" onClick={() => setDay(i)} aria-pressed={day === i}
                        className={`flex w-16 shrink-0 flex-col items-center rounded-2xl border py-2.5 transition-all ${day === i ? 'border-gold bg-gold text-velvet' : 'border-cream/15 hover:border-gold'}`}>
                        <span className="text-xs font-bold uppercase">{d.wd}</span><span className="text-2xl font-bold leading-tight">{d.day}</span><span className="text-xs">{d.mon}</span>
                      </button>
                    ))}
                  </div>
                  <p className="mt-5 text-sm font-bold text-dim">Format</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {film.formats.map((f) => <button key={f} type="button" onClick={() => setFormat(f)} aria-pressed={format === f} className={`chip ${format === f ? '!border-gold bg-gold/15 text-gold' : ''}`}>{f}{PRICE.extra[f] ? ` +${PRICE.extra[f]} ₾` : ''}</button>)}
                  </div>
                  <p className="mt-5 text-sm font-bold text-dim">Showtime</p>
                  <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {TIMES.map((t) => {
                      const past = pastTime(day, t), left = SEATS * ROWS.length - takenSeats(`${film.id}${DAYS[day].key}${t}`).size
                      return (
                        <button key={t} type="button" disabled={past} onClick={() => setTime(t)} aria-pressed={time === t}
                          className={`rounded-2xl border px-3 py-3 text-left transition-all disabled:opacity-30 ${time === t ? 'border-gold bg-gold/15' : 'border-cream/15 hover:border-gold'}`}>
                          <span className="block text-2xl font-bold tabular-nums">{t}</span>
                          <span className={`text-xs ${left < 60 ? 'text-[#ff8a8a]' : 'text-dim'}`}>{past ? 'Started' : `${left} seats left`}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div>
                  <div className="relative mx-auto max-w-[620px]">
                    <svg viewBox="0 0 600 60" className="w-full" aria-hidden="true">
                      <defs><linearGradient id="glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6ead8" stopOpacity=".35" /><stop offset="1" stopColor="#f6ead8" stopOpacity="0" /></linearGradient></defs>
                      <path d="M30 14 Q300 -6 570 14 L540 60 Q300 40 60 60z" fill="url(#glow)" />
                      <path d="M30 14 Q300 -6 570 14" fill="none" stroke="#f6ead8" strokeWidth="4" strokeLinecap="round" />
                    </svg>
                    <p className="-mt-6 text-center text-xs font-bold uppercase tracking-[.4em] text-dim">Screen</p>
                  </div>
                  <div className="mx-auto mt-6 w-fit max-w-full overflow-x-auto pb-2">
                    {ROWS.map((r) => (
                      <div key={r} className="flex items-center gap-1 sm:gap-1.5">
                        <span className="w-5 text-center text-xs font-bold text-dim">{r}</span>
                        {Array.from({ length: SEATS }, (_, k) => {
                          const id = `${r}${k + 1}`, isTaken = taken.has(id), on = seats.includes(id)
                          return (
                            <button key={id} type="button" disabled={isTaken} onClick={() => toggleSeat(id)} aria-pressed={on}
                              aria-label={`Seat ${id}${vip(id) ? ', VIP' : ''}${isTaken ? ', taken' : ''}`}
                              className={`group relative my-0.5 size-6 rounded-t-lg rounded-b-sm transition-all duration-200 sm:size-8 ${k === 2 || k === 8 ? 'mr-3 sm:mr-5' : ''} ${isTaken ? 'cursor-not-allowed bg-black/35 ring-1 ring-inset ring-cream/10' : on ? 'scale-110 bg-gold shadow-[0_0_14px_var(--color-gold)]' : vip(id) ? 'bg-wine hover:-translate-y-0.5 hover:bg-[#c81d3d]' : 'bg-cream/55 hover:-translate-y-0.5 hover:bg-cream/80'}`}>
                              {on && <span className="absolute inset-0 grid animate-[pop_.3s] place-items-center text-[9px] font-bold text-velvet sm:text-[11px]">{k + 1}</span>}
                              {isTaken && <span className="absolute inset-0 grid place-items-center text-[10px] text-cream/30" aria-hidden="true">×</span>}
                            </button>
                          )
                        })}
                        <span className="w-5 text-center text-xs font-bold text-dim">{r}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 flex flex-wrap justify-center gap-4 text-sm text-dim">
                    {[['bg-cream/55', `Standard ${gel(PRICE.std + PRICE.extra[format])}`], ['bg-wine', `VIP recliner ${gel(PRICE.vip + PRICE.extra[format])}`], ['bg-gold', 'Your seats'], ['bg-black/35 ring-1 ring-inset ring-cream/10', 'Taken']].map(([c, l]) => (
                      <span key={l} className="flex items-center gap-2"><span className={`size-4 rounded-t-md rounded-b-sm ${c}`} />{l}</span>
                    ))}
                  </div>
                  <p className="mt-3 text-center text-sm text-dim">{seats.length ? `${seats.join(', ')} · up to 8 seats` : 'Tap seats to pick them. Up to 8.'}</p>
                </div>
              )}

              {step === 2 && (
                <div>
                  <p className="font-deco text-3xl">Snacks for the show?</p>
                  <p className="mt-1 text-dim">Optional. They will be ready at the bar.</p>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                    {SNACKS.map((s) => {
                      const n = snacks[s.id] || 0
                      return (
                        <li key={s.id} className={`flex items-center gap-3 rounded-2xl border p-3 transition-colors ${n ? 'border-gold bg-gold/10' : 'border-cream/15'}`}>
                          <span className={n ? 'animate-[pop_.35s]' : ''} key={n}><SnackArt kind={s.art} /></span>
                          <span className="flex-1"><span className="block font-bold">{s.name}</span><span className="text-sm text-dim">{gel(s.price)}</span></span>
                          <span className="flex items-center rounded-full border border-cream/20">
                            <button type="button" onClick={() => setSnacks((o) => ({ ...o, [s.id]: Math.max(0, n - 1) }))} aria-label={`Fewer ${s.name}`} className="grid size-10 place-items-center rounded-full text-xl hover:text-gold">−</button>
                            <span className="w-6 text-center font-bold tabular-nums">{n}</span>
                            <button type="button" onClick={() => setSnacks((o) => ({ ...o, [s.id]: Math.min(9, n + 1) }))} aria-label={`More ${s.name}`} className="grid size-10 place-items-center rounded-full text-xl hover:text-gold">+</button>
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}

              {step === 3 && (
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <p className="font-deco text-3xl">Almost there</p>
                    <label className="mt-5 block">
                      <span className="text-sm font-bold text-dim">Name on the ticket</span>
                      <input autoFocus value={name} onChange={(e) => setName(e.target.value.slice(0, 40))} placeholder="Your name" className="mt-2 w-full rounded-2xl border border-cream/20 bg-velvet px-4 py-3 text-[16px] outline-none focus:border-gold" />
                    </label>
                    <p className="mt-3 text-sm text-dim">This is a demo, so there is no payment and nothing is really booked.</p>
                  </div>
                  <div className="rounded-2xl border border-cream/15 p-4">
                    <p className="text-sm font-bold uppercase tracking-wider text-dim">Summary</p>
                    <ul className="mt-3 grid gap-2 text-[15px]">
                      <li className="flex justify-between"><span>{DAYS[day].wd} {DAYS[day].day} {DAYS[day].mon}, {time}</span><span className="text-dim">{format}</span></li>
                      {seats.map((s) => <li key={s} className="flex justify-between"><span>Seat {s}{vip(s) ? ' · VIP' : ''}</span><span>{gel(seatPrice(s))}</span></li>)}
                      {SNACKS.filter((s) => snacks[s.id]).map((s) => <li key={s.id} className="flex justify-between"><span>{snacks[s.id]} × {s.name}</span><span>{gel(snacks[s.id] * s.price)}</span></li>)}
                    </ul>
                    <p className="mt-3 flex justify-between border-t border-cream/15 pt-3 text-lg font-bold"><span>Total</span><span className="text-gold">{gel(total)}</span></p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* footer */}
        <div className="flex items-center gap-3 border-t border-cream/10 p-4 sm:p-5">
          {ticket ? (
            <button type="button" onClick={onClose} className="btn btn-gold ml-auto">Done</button>
          ) : (
            <>
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wider text-dim">{seats.length} seat{seats.length === 1 ? '' : 's'}</p>
                <p key={total} className="animate-[pop_.3s] text-2xl font-bold tabular-nums text-gold">{gel(total)}</p>
              </div>
              {step > 0 && <button type="button" onClick={() => setStep((s) => s - 1)} className="btn ml-auto border border-cream/20">Back</button>}
              <button type="button" disabled={!canNext} onClick={() => (step === 3 ? confirm() : setStep((s) => s + 1))} className={`btn btn-gold ${step === 0 ? 'ml-auto' : ''}`}>
                {step === 3 ? 'Confirm booking' : step === 2 && !snackTotal ? 'Skip' : 'Continue'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function Barcode({ seed }) {
  let s = hash(seed)
  const bars = Array.from({ length: 46 }, () => { s = (s * 1664525 + 1013904223) >>> 0; return 1 + (s % 3) })
  let x = 0
  return (
    <svg viewBox="0 0 160 40" className="h-12 w-full" aria-hidden="true">
      {bars.map((w, i) => { const r = <rect key={i} x={x} y="0" width={i % 2 ? w : w * 0.7} height="40" fill={i % 2 ? '#1a0710' : 'transparent'} />; x += w + 0.6; return r })}
    </svg>
  )
}

function TicketView({ t, film }) {
  return (
    <div className="text-center">
      <p className="font-deco text-4xl text-gold">You’re in!</p>
      <p className="mt-1 text-dim">Show this ticket at the door. Enjoy the film.</p>
      <div className="mx-auto mt-6 max-w-[420px] overflow-hidden pt-1">
        <div className="animate-[print_1.1s_cubic-bezier(.2,.8,.2,1)_both]">
          <div className="relative grid grid-cols-[96px_1fr] overflow-hidden rounded-t-2xl bg-cream text-left text-velvet">
            <Poster f={film} title={false} className="h-full w-full object-cover" />
            <div className="p-4">
              <p className="font-deco text-2xl leading-tight">{t.title}</p>
              <p className="mt-1 text-sm">{t.date} · {t.time}</p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                <span><b className="block text-[10px] uppercase tracking-wider opacity-60">Hall</b>{t.hall}</span>
                <span><b className="block text-[10px] uppercase tracking-wider opacity-60">Format</b>{t.format}</span>
                <span><b className="block text-[10px] uppercase tracking-wider opacity-60">Seats</b>{t.seats.join(' ')}</span>
              </div>
            </div>
          </div>
          <div className="relative h-5 bg-cream">
            <span className="absolute -left-3 top-1/2 size-6 -translate-y-1/2 rounded-full bg-velvet-2" /><span className="absolute -right-3 top-1/2 size-6 -translate-y-1/2 rounded-full bg-velvet-2" />
            <span className="absolute inset-x-5 top-1/2 border-t-2 border-dashed border-velvet/30" />
          </div>
          <div className="rounded-b-2xl bg-cream px-4 pb-4 text-velvet">
            <Barcode seed={t.id} />
            <p className="mt-1 flex justify-between text-xs font-bold"><span>{t.name}</span><span>{t.id}</span><span>{gel(t.total)}</span></p>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------- page ---------- */
export default function App() {
  const [feat, setFeat] = useState(0)
  const [genre, setGenre] = useState('All')
  const [book, setBook] = useState(null)
  const [tickets, setTickets] = useState(() => load('kino-tickets', []))
  const [mine, setMine] = useState(false)
  const pause = useRef(false)
  useEffect(() => save('kino-tickets', tickets), [tickets])
  useEffect(() => {
    const t = setInterval(() => { if (!pause.current) setFeat((f) => (f + 1) % 3) }, 6000)
    return () => clearInterval(t)
  }, [])
  const F = FILMS[[0, 3, 5][feat]]
  const shown = FILMS.filter((f) => genre === 'All' || f.genre === genre)
  const filmOf = (id) => FILMS.find((f) => f.id === id)

  return (
    <div className="min-h-dvh">
      {/* marquee header */}
      <header className="sticky top-0 z-30 border-b border-gold/20 bg-velvet/85 backdrop-blur">
        <div className="bulbs h-1.5 opacity-70" aria-hidden="true" />
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href="#" className="flex items-baseline gap-2" aria-label="Kino home"><span className="font-deco text-3xl tracking-wider text-gold">KINO</span><span className="hidden text-xs uppercase tracking-[.3em] text-dim sm:inline">Tbilisi</span></a>
          <nav className="flex items-center gap-2">
            <a href="#films" className="chip hidden sm:inline-flex">Now showing</a>
            <button type="button" onClick={() => setMine(true)} className="chip flex items-center gap-2 !border-gold/50">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z" /></svg>
              My tickets <span key={tickets.length} className="grid min-w-5 animate-[pop_.4s] place-items-center rounded-full bg-gold px-1 text-xs font-bold text-velvet">{tickets.length}</span>
            </button>
          </nav>
        </div>
      </header>

      {/* hero */}
      <section className="relative overflow-hidden" onMouseEnter={() => { pause.current = true }} onMouseLeave={() => { pause.current = false }}>
        <div key={F.id} className="absolute inset-0 animate-[kenburns_6s_ease-out_both] opacity-40 blur-2xl" aria-hidden="true"><Poster f={F} title={false} className="size-full scale-150 object-cover" /></div>
        <div className="absolute inset-0 bg-gradient-to-b from-velvet/40 via-velvet/70 to-velvet" aria-hidden="true" />
        {[['left-[8%]', '0s'], ['right-[8%]', '1.5s']].map(([pos, d]) => (
          <div key={pos} className={`pointer-events-none absolute -top-10 ${pos} h-[120%] w-40 origin-top animate-[sweep_6s_ease-in-out_infinite] bg-gradient-to-b from-cream/25 to-transparent [clip-path:polygon(45%_0,55%_0,100%_100%,0_100%)]`} style={{ animationDelay: d }} aria-hidden="true" />
        ))}
        <div className="relative mx-auto grid max-w-[1200px] items-center gap-10 px-4 pb-16 pt-12 sm:px-6 md:grid-cols-[1.2fr_.8fr] md:pt-20">
          <div key={F.id + 't'}>
            <p className="animate-[fade-up_.6s_both] text-sm font-bold uppercase tracking-[.3em] text-gold">Featured · {F.genre}</p>
            <h1 className="mt-4 animate-[fade-up_.7s_.08s_both] font-deco text-[clamp(48px,8vw,104px)] leading-[.92]">{F.title}</h1>
            <p className="mt-4 animate-[fade-up_.7s_.16s_both] font-deco text-xl text-gold/90">{F.tagline}</p>
            <p className="mt-4 max-w-[520px] animate-[fade-up_.7s_.22s_both] text-lg text-dim">{F.blurb}</p>
            <p className="mt-5 flex animate-[fade-up_.7s_.28s_both] flex-wrap items-center gap-3 text-sm">
              <Stars value={F.rating} /><span className="text-dim">{hrs(F.mins)}</span><span className="rounded border border-cream/30 px-1.5 text-xs">{F.age}</span>{F.formats.map((x) => <span key={x} className="rounded bg-cream/10 px-1.5 text-xs">{x}</span>)}
            </p>
            <div className="mt-8 flex animate-[fade-up_.7s_.34s_both] flex-wrap gap-3">
              <button type="button" onClick={() => setBook(F.id)} className="btn btn-gold">Book tickets</button>
              <a href="#films" className="btn border border-cream/25">All films</a>
            </div>
            <div className="mt-10 flex gap-2" role="group" aria-label="Featured film">
              {[0, 1, 2].map((i) => <button key={i} type="button" onClick={() => setFeat(i)} aria-label={`Show featured film ${i + 1}`} aria-pressed={feat === i} className={`h-1.5 rounded-full transition-all duration-500 ${feat === i ? 'w-10 bg-gold' : 'w-4 bg-cream/30'}`} />)}
            </div>
          </div>
          <div key={F.id + 'p'} className="relative mx-auto w-full max-w-[270px] animate-[pop-in_.7s_.1s_both] sm:max-w-[340px]">
            <div className="bulbs absolute -inset-4 rounded-[28px] border border-gold/40 bg-velvet-2" aria-hidden="true" />
            <Poster f={F} className="relative w-full rounded-2xl shadow-[0_40px_80px_-20px_rgb(0_0_0/.9)]" />
          </div>
        </div>
      </section>

      {/* films */}
      <section id="films" className="mx-auto max-w-[1200px] scroll-mt-20 px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Reveal><h2 className="font-deco text-5xl">Now showing</h2><p className="mt-2 text-dim">Pick a film, then a time and your seats.</p></Reveal>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Genre">
            {GENRES.map((g) => <button key={g} type="button" onClick={() => setGenre(g)} aria-pressed={genre === g} className={`chip ${genre === g ? '!border-gold bg-gold text-velvet' : ''}`}>{g}</button>)}
          </div>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3">
          {shown.map((f, i) => (
            <Reveal as="li" key={f.id} delay={(i % 3) * 90} className="group">
              <button type="button" onClick={() => setBook(f.id)} className="block w-full text-left" aria-label={`Book ${f.title}`}>
                <div className="relative overflow-hidden rounded-2xl shadow-[0_24px_50px_-24px_rgb(0_0_0/.9)] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:-translate-y-2 group-hover:rotate-[-1deg]">
                  <Poster f={f} className="block w-full transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute inset-x-3 bottom-3 translate-y-3 rounded-full bg-gold py-2.5 text-center text-sm font-bold text-velvet opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">Book tickets</span>
                  <span className="absolute left-3 top-3 rounded-full bg-velvet/80 px-2.5 py-1 text-xs backdrop-blur"><Stars value={f.rating} /></span>
                </div>
                <p className="mt-4 font-deco text-2xl leading-tight transition-colors group-hover:text-gold">{f.title}</p>
                <p className="mt-1 text-sm text-dim">{f.genre} · {hrs(f.mins)} · {f.age}</p>
              </button>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="border-y border-gold/20 bg-velvet-2">
        <div className="mx-auto grid max-w-[1200px] gap-6 px-4 py-12 sm:grid-cols-3 sm:px-6">
          {[['6 halls', 'Including one IMAX and a VIP lounge with recliners.'], ['Fresh popcorn', 'Salted or caramel, ready when you arrive.'], ['Pick any seat', 'A live seat map for every single show.']].map(([t, d], i) => (
            <Reveal key={t} delay={i * 80}><p className="font-deco text-3xl text-gold">{t}</p><p className="mt-1 text-dim">{d}</p></Reveal>
          ))}
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-10 sm:px-6">
        <p className="max-w-[620px] text-sm text-dim">Kino is a demo cinema booking app built with React and Tailwind CSS by Nutsa Razmadze. The films are made up and no payment is taken.</p>
        <a href={PORTFOLIO_URL} className="btn border border-gold/50 text-gold hover:bg-gold hover:text-velvet">← Built by Nutsa · Portfolio</a>
      </footer>

      {book && <Booking film={filmOf(book)} onClose={() => setBook(null)} onBooked={(t) => setTickets((l) => [t, ...l])} />}

      {/* my tickets drawer */}
      <div onClick={() => setMine(false)} className={`fixed inset-0 z-40 bg-black/60 transition-opacity duration-300 ${mine ? 'opacity-100' : 'pointer-events-none opacity-0'}`} />
      <aside aria-label="My tickets" aria-hidden={!mine} className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-[400px] flex-col border-l border-gold/30 bg-velvet-2 transition-[transform,visibility] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${mine ? 'visible translate-x-0' : 'invisible translate-x-full'}`}>
        <div className="flex items-center justify-between border-b border-cream/10 p-5">
          <h2 className="font-deco text-3xl">My tickets</h2>
          <button type="button" onClick={() => setMine(false)} aria-label="Close" className="grid size-10 place-items-center rounded-full border border-cream/20 text-xl hover:border-gold">×</button>
        </div>
        <ul className="flex-1 space-y-3 overflow-y-auto p-4">
          {tickets.map((t) => (
            <li key={t.id} className="flex gap-3 rounded-2xl bg-cream p-3 text-velvet">
              <Poster f={filmOf(t.film)} title={false} className="h-20 w-14 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-deco text-lg">{t.title}</p>
                <p className="text-sm">{t.date} · {t.time} · {t.format}</p>
                <p className="text-sm opacity-70">Seats {t.seats.join(', ')}</p>
              </div>
              <button type="button" onClick={() => setTickets((l) => l.filter((x) => x.id !== t.id))} aria-label={`Remove ticket for ${t.title}`} className="self-start text-lg opacity-50 hover:opacity-100">×</button>
            </li>
          ))}
          {!tickets.length && <li className="px-4 py-16 text-center text-dim">No tickets yet. Pick a film and grab a seat.</li>}
        </ul>
      </aside>
    </div>
  )
}
