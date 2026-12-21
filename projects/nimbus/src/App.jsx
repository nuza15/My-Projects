import { useEffect, useMemo, useRef, useState } from 'react'
import { CITIES, LABEL, forecast, localNow } from './data'
import Reveal from './Reveal'
import { PORTFOLIO_URL } from './config'

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* ignore */ } }
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------- sky colours per condition, day and night ---------- */
const SKY = {
  clear: ['#3a8dff', '#8ec5ff', '#ffd9a0'], partly: ['#4b86e0', '#9bbbe8', '#e9d7c2'], cloudy: ['#5d6f8c', '#97a4b8', '#c9cfd8'],
  rain: ['#3b4a63', '#5f7189', '#8b98a8'], storm: ['#1d2233', '#3a3f5a', '#5c5470'], snow: ['#8aa4c4', '#c4d3e6', '#eef3f9'], fog: ['#8f97a3', '#b8bec6', '#d9dbdf'],
}
const NIGHT = { clear: ['#070b1f', '#16204a', '#2d2a5e'], partly: ['#0a1028', '#1c2550', '#33325c'], cloudy: ['#121726', '#262c3e', '#3a3f52'], rain: ['#0d1220', '#1f2738', '#323a4d'], storm: ['#06070d', '#171a2a', '#2a2540'], snow: ['#1a2238', '#33405e', '#56628a'], fog: ['#1f232b', '#353a44', '#4b505a'] }

/* ---------- icons ---------- */
function WIcon({ cond, day = true, className = 'size-8' }) {
  const sun = <g><circle cx="20" cy="20" r="8" fill="#ffd45c" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <rect key={a} x="19" y="4" width="2" height="5" rx="1" fill="#ffd45c" transform={`rotate(${a} 20 20)`} />)}</g>
  const moon = <path d="M24 8a12 12 0 1 0 8 18 10 10 0 0 1-8-18z" fill="#e9ecff" />
  const cloud = (fill = '#fff', dx = 0, dy = 0) => <path transform={`translate(${dx} ${dy})`} d="M14 34a7 7 0 0 1-1-14 9.5 9.5 0 0 1 18-3 8 8 0 0 1 3 17z" fill={fill} />
  const body = {
    clear: day ? sun : moon,
    partly: <g><g transform="translate(-4 -5) scale(.85)">{day ? sun : moon}</g>{cloud('#fff', 4, 4)}</g>,
    cloudy: <g>{cloud('#c7d0de', -4, -4)}{cloud('#fff', 3, 2)}</g>,
    rain: <g>{cloud('#e3e8f0', 0, -4)}{[14, 21, 28].map((x) => <path key={x} d={`M${x} 34l-2 6`} stroke="#7cc4ff" strokeWidth="2.5" strokeLinecap="round" />)}</g>,
    storm: <g>{cloud('#b9c0cf', 0, -5)}<path d="M21 28l-5 8h5l-3 7 8-10h-5l3-5z" fill="#ffd45c" /></g>,
    snow: <g>{cloud('#fff', 0, -5)}{[13, 20, 27].map((x, i) => <circle key={x} cx={x} cy={36 + (i % 2) * 3} r="2" fill="#fff" />)}</g>,
    fog: <g>{cloud('#e8ebef', 0, -6)}{[30, 35].map((y, i) => <rect key={y} x={6 + i * 4} y={y} width="28" height="2.5" rx="1.25" fill="#fff" opacity=".9" />)}</g>,
  }[cond]
  return <svg viewBox="0 0 40 44" className={className} aria-hidden="true">{body}</svg>
}

/* ---------- rain and snow ---------- */
function Particles({ type }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!type || reduce()) return
    const c = ref.current, g = c.getContext('2d')
    let raf, w, h
    const size = () => { w = c.width = innerWidth; h = c.height = innerHeight }
    size(); addEventListener('resize', size)
    const n = type === 'snow' ? 140 : 220
    const ps = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, s: Math.random() * 0.8 + 0.4, o: Math.random() * Math.PI * 2 }))
    const draw = () => {
      g.clearRect(0, 0, w, h)
      for (const p of ps) {
        if (type === 'snow') {
          p.y += p.s * 1.2; p.o += 0.01; p.x += Math.sin(p.o) * 0.6
          g.globalAlpha = 0.5 + p.s * 0.4; g.fillStyle = '#fff'
          g.beginPath(); g.arc(p.x, p.y, p.s * 2.6, 0, Math.PI * 2); g.fill()
        } else {
          p.y += p.s * 16; p.x -= p.s * 2
          g.globalAlpha = 0.25 + p.s * 0.35; g.strokeStyle = '#cfe4ff'; g.lineWidth = 1.2
          g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + 2.5, p.y - 16 * p.s); g.stroke()
        }
        if (p.y > h + 20) { p.y = -20; p.x = Math.random() * (w + 100) }
        if (p.x < -20) p.x = w + 10
      }
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size) }
  }, [type])
  return type ? <canvas ref={ref} className="pointer-events-none fixed inset-0 z-0" aria-hidden="true" /> : null
}

function Sky({ cond, day }) {
  const [a, b, c] = (day ? SKY : NIGHT)[cond]
  const clouds = { clear: 0, partly: 3, cloudy: 6, rain: 6, storm: 7, snow: 5, fog: 4 }[cond]
  const stars = useMemo(() => Array.from({ length: 70 }, () => ({ x: Math.random() * 100, y: Math.random() * 60, s: Math.random() * 2 + 0.5, d: Math.random() * 4 })), [])
  return (
    <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 transition-[background] duration-[1500ms]" style={{ background: `linear-gradient(180deg, ${a} 0%, ${b} 55%, ${c} 100%)` }} />
      {!day && ['clear', 'partly'].includes(cond) && stars.map((s, i) => <span key={i} className="absolute rounded-full bg-white animate-[twinkle_3s_ease-in-out_infinite]" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${s.d}s` }} />)}
      {['clear', 'partly'].includes(cond) && (day ? (
        <div className="absolute right-[8%] top-[8%] size-[min(38vw,300px)]">
          <div className="absolute inset-0 animate-[spin_40s_linear_infinite] rounded-full bg-[repeating-conic-gradient(from_0deg,rgb(255_236_170/.35)_0_8deg,transparent_8deg_22deg)] [mask-image:radial-gradient(circle,#000_30%,transparent_70%)]" />
          <div className="absolute inset-[30%] rounded-full bg-[#ffe27a] shadow-[0_0_120px_40px_rgb(255_220_120/.6)]" />
        </div>
      ) : (
        <div className="absolute right-[12%] top-[10%] size-[min(20vw,140px)] rounded-full bg-[#eef0ff] shadow-[0_0_80px_20px_rgb(220_225_255/.35)] [mask-image:radial-gradient(circle_at_30%_35%,transparent_42%,#000_43%)]" />
      ))}
      {Array.from({ length: clouds }, (_, i) => (
        <svg key={i} viewBox="0 0 200 80" className="absolute animate-[drift_linear_infinite]"
          style={{ top: `${6 + ((i * 37) % 50)}%`, width: `${220 + ((i * 83) % 200)}px`, opacity: cond === 'storm' ? 0.55 : 0.75, animationDuration: `${70 + ((i * 29) % 60)}s`, animationDelay: `${-i * 17}s`, filter: 'blur(1px)' }}>
          <path d="M40 70a26 26 0 0 1-4-52 38 38 0 0 1 72-8 30 30 0 0 1 52 18 24 24 0 0 1 0 42z" fill={day ? '#fff' : '#9aa4c0'} opacity={cond === 'storm' || cond === 'rain' ? 0.6 : 0.9} />
        </svg>
      ))}
      {cond === 'fog' && [0, 1, 2].map((i) => <div key={i} className="absolute inset-x-[-20%] h-40 animate-[fog_24s_ease-in-out_infinite] bg-white/25 blur-2xl" style={{ top: `${35 + i * 18}%`, animationDelay: `${-i * 7}s` }} />)}
      {cond === 'storm' && <div className="absolute inset-0 animate-[flash_7s_infinite] bg-white" />}
    </div>
  )
}

/* ---------- pieces ---------- */
function useCount(to) {
  const [v, setV] = useState(to)
  const from = useRef(to)
  useEffect(() => {
    if (reduce()) { setV(to); return }
    const a = from.current, start = performance.now()
    let raf
    const step = (t) => {
      const k = Math.min(1, (t - start) / 900), e = 1 - (1 - k) ** 3
      setV(a + (to - a) * e)
      if (k < 1) raf = requestAnimationFrame(step); else from.current = to
    }
    raf = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(raf); from.current = to }
  }, [to])
  return v
}

function Hourly({ hours, u }) {
  const W = 64, H = 90, n = hours.length
  const ts = hours.map((h) => u(h.t)), min = Math.min(...ts), max = Math.max(...ts)
  const y = (t) => 18 + (1 - (t - min) / (max - min || 1)) * (H - 36)
  const pts = ts.map((t, i) => [i * W + W / 2, y(t)])
  const d = pts.map(([x, yy], i) => (i ? `L${x} ${yy}` : `M${x} ${yy}`)).join(' ')
  return (
    <div className="-mx-5 overflow-x-auto px-5 pb-2 [scrollbar-width:thin]">
      <div className="relative" style={{ width: n * W }}>
        <div className="flex">
          {hours.map((h, i) => (
            <div key={i} className="flex w-16 shrink-0 flex-col items-center gap-1 text-center animate-[fade-up_.5s_both]" style={{ animationDelay: `${i * 25}ms` }}>
              <span className={`text-sm ${i ? 'text-white/70' : 'font-semibold'}`}>{h.label}</span>
              <WIcon cond={h.cond} day={h.day} className="size-8" />
              <span className="text-xs text-sky-100/80">{h.rain > 20 ? `${h.rain}%` : '\u00a0'}</span>
            </div>
          ))}
        </div>
        <svg width={n * W} height={H} className="block overflow-visible" aria-hidden="true">
          <defs><linearGradient id="hfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
          <path d={`${d} L${pts[n - 1][0]} ${H} L${pts[0][0]} ${H}Z`} fill="url(#hfill)" className="animate-[fade-up_1s_.3s_both]" />
          <path key={d} d={d} fill="none" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" pathLength="1" strokeDasharray="1" className="animate-[draw-line_1.4s_ease-out_both]" />
          {pts.map(([x, yy], i) => (
            <g key={i}><circle cx={x} cy={yy} r={i ? 3 : 5} fill="#fff" /><text x={x} y={yy - 9} textAnchor="middle" fontSize="13" fontWeight="500" fill="#fff">{Math.round(ts[i])}°</text></g>
          ))}
        </svg>
      </div>
    </div>
  )
}

function Tile({ title, children, i = 0 }) {
  return (
    <Reveal delay={i * 60} className="glass flex min-h-[150px] flex-col p-4">
      <p className="text-xs font-medium uppercase tracking-[.16em] text-white/65">{title}</p>
      <div className="mt-2 flex-1">{children}</div>
    </Reveal>
  )
}

export default function App() {
  const [cityId, setCityId] = useState(() => load('nimbus-city', 'tbilisi'))
  const [fav, setFav] = useState(() => load('nimbus-fav', ['tbilisi', 'batumi', 'reykjavik', 'bangkok']))
  const [unit, setUnit] = useState(() => load('nimbus-unit', 'C'))
  const [q, setQ] = useState('')
  const [focus, setFocus] = useState(false)
  const [now, setNow] = useState(() => new Date())
  const city = CITIES.find((c) => c.id === cityId) ?? CITIES[0]

  useEffect(() => { const t = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(t) }, [])
  useEffect(() => save('nimbus-city', cityId), [cityId])
  useEffect(() => save('nimbus-fav', fav), [fav])
  useEffect(() => save('nimbus-unit', unit), [unit])

  const minuteKey = Math.floor(now.getTime() / 60000)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const f = useMemo(() => forecast(city, now), [city, minuteKey])
  const u = (c) => (unit === 'C' ? c : c * 9 / 5 + 32)
  const temp = useCount(Math.round(u(f.t)))
  const local = localNow(city.tz, now)
  const time = `${String(local.h).padStart(2, '0')}:${String(local.m).padStart(2, '0')}`
  const weekMin = Math.min(...f.daily.map((d) => d.lo)), weekMax = Math.max(...f.daily.map((d) => d.hi))
  const matches = CITIES.filter((c) => `${c.name} ${c.country}`.toLowerCase().includes(q.trim().toLowerCase()))
  const pick = (id) => { setCityId(id); setQ(''); setFocus(false); scrollTo({ top: 0, behavior: 'smooth' }) }
  const isFav = fav.includes(city.id)
  const particles = city.cond === 'snow' ? 'snow' : ['rain', 'storm'].includes(city.cond) ? 'rain' : null

  return (
    <div className="relative min-h-dvh text-white">
      <Sky cond={city.cond} day={f.day} />
      <Particles key={city.id} type={particles} />

      <div className="relative z-10 mx-auto max-w-[1160px] px-4 pb-16 pt-5 sm:px-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <a href="#" className="flex items-center gap-2 text-2xl font-semibold tracking-tight" aria-label="Nimbus home">
            <WIcon cond="partly" className="size-9" /> nimbus
          </a>
          <div className="flex items-center gap-2">
            <div className="relative">
              <label className="glass flex w-[min(68vw,300px)] items-center gap-2 !rounded-full px-4 py-2.5">
                <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m20 20-4.5-4.5M10.5 17a6.5 6.5 0 1 1 0-13 6.5 6.5 0 0 1 0 13z" /></svg>
                <input value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)}
                  onKeyDown={(e) => e.key === 'Enter' && matches[0] && pick(matches[0].id)}
                  placeholder="Search a city" aria-label="Search a city" className="w-full bg-transparent text-[15px] outline-none placeholder:text-white/60" />
              </label>
              {focus && (
                <ul className="absolute right-0 top-full z-30 mt-2 w-full animate-[fade-up_.25s_both] overflow-hidden rounded-2xl border border-white/20 bg-slate-900/80 p-1.5 backdrop-blur-xl">
                  {matches.map((c) => (
                    <li key={c.id}>
                      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(c.id)} className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left hover:bg-white/10">
                        <span><span className="font-medium">{c.name}</span> <span className="text-sm text-white/60">{c.country}</span></span>
                        <WIcon cond={c.cond} className="size-6" />
                      </button>
                    </li>
                  ))}
                  {!matches.length && <li className="px-3 py-2 text-sm text-white/60">No city found</li>}
                </ul>
              )}
            </div>
            <div className="glass flex !rounded-full p-1" role="group" aria-label="Units">
              {['C', 'F'].map((x) => (
                <button key={x} type="button" onClick={() => setUnit(x)} aria-pressed={unit === x} className={`size-9 rounded-full text-sm font-semibold transition-colors ${unit === x ? 'bg-white text-slate-900' : 'text-white/80'}`}>°{x}</button>
              ))}
            </div>
          </div>
        </header>

        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {fav.map((id) => {
            const c = CITIES.find((x) => x.id === id)
            const ft = Math.round(u(forecast(c, now).t))
            return (
              <button key={id} type="button" onClick={() => pick(id)} aria-pressed={id === cityId}
                className={`glass flex shrink-0 items-center gap-2 !rounded-full py-1.5 pl-2 pr-4 text-sm transition-all ${id === cityId ? '!bg-white/30 ring-1 ring-white/60' : 'hover:!bg-white/20'}`}>
                <WIcon cond={c.cond} className="size-6" /> {c.name} <b className="font-semibold">{ft}°</b>
              </button>
            )
          })}
        </div>

        {/* current */}
        <section key={city.id} className="mt-10 grid gap-6 md:grid-cols-[1.1fr_1fr] md:items-end">
          <div>
            <p className="flex animate-[fade-up_.6s_both] items-center gap-2 text-lg text-white/85">
              {city.country} · {local.wd} {time}
              <button type="button" onClick={() => setFav((l) => (isFav ? l.filter((x) => x !== city.id) : [...l, city.id]))} aria-pressed={isFav}
                aria-label={isFav ? `Remove ${city.name} from favourites` : `Add ${city.name} to favourites`} className="ml-1 grid size-8 place-items-center rounded-full hover:bg-white/15">
                <svg viewBox="0 0 24 24" className={`size-5 transition-transform ${isFav ? 'scale-110' : ''}`} fill={isFav ? '#ffd45c' : 'none'} stroke={isFav ? '#ffd45c' : 'currentColor'} strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" /></svg>
              </button>
            </p>
            <h1 className="animate-[fade-up_.7s_.05s_both] text-[clamp(44px,7vw,84px)] font-semibold leading-none tracking-tight">{city.name}</h1>
            <p className="mt-2 animate-[fade-up_.7s_.1s_both] text-[clamp(110px,20vw,220px)] font-extralight leading-[.85] tracking-[-.06em] [text-shadow:0_10px_50px_rgb(0_0_0/.15)]">{Math.round(temp)}°</p>
            <p className="mt-3 flex animate-[fade-up_.7s_.15s_both] items-center gap-2 text-2xl"><WIcon cond={city.cond} day={f.day} className="size-10" />{LABEL[city.cond]}</p>
            <p className="mt-1 animate-[fade-up_.7s_.2s_both] text-white/80">H {Math.round(u(f.hi))}°  ·  L {Math.round(u(f.lo))}°  ·  Feels like {Math.round(u(f.feels))}°</p>
          </div>

          <div className="glass animate-[fade-up_.8s_.2s_both] p-5">
            <p className="text-xs font-medium uppercase tracking-[.16em] text-white/65">Next 24 hours</p>
            <div className="mt-3"><Hourly hours={f.hourly} u={u} /></div>
          </div>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <Reveal className="glass p-5">
            <p className="text-xs font-medium uppercase tracking-[.16em] text-white/65">7-day forecast</p>
            <ul className="mt-2 divide-y divide-white/15">
              {f.daily.map((d, i) => {
                const l = ((d.lo - weekMin) / (weekMax - weekMin || 1)) * 100, r = ((d.hi - weekMin) / (weekMax - weekMin || 1)) * 100
                return (
                  <li key={i} className="grid grid-cols-[64px_36px_40px_1fr_40px] items-center gap-2 py-2.5">
                    <span className={i ? '' : 'font-semibold'}>{d.label}</span>
                    <WIcon cond={d.cond} className="size-7" />
                    <span className="text-right text-white/70">{Math.round(u(d.lo))}°</span>
                    <span className="relative h-1.5 rounded-full bg-white/20">
                      <span className="absolute inset-y-0 origin-left animate-[grow_.9s_cubic-bezier(.2,.8,.2,1)_both] rounded-full bg-gradient-to-r from-sky-300 via-amber-200 to-orange-300" style={{ left: `${l}%`, width: `${Math.max(6, r - l)}%`, animationDelay: `${i * 70}ms` }} />
                      {i === 0 && <span className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-slate-800" style={{ left: `${((f.t - weekMin) / (weekMax - weekMin || 1)) * 100}%` }} />}
                    </span>
                    <span className="font-semibold">{Math.round(u(d.hi))}°</span>
                  </li>
                )
              })}
            </ul>
          </Reveal>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Tile title="Wind" i={0}>
              <div className="flex items-center gap-3">
                <svg viewBox="0 0 60 60" className="size-16" aria-hidden="true">
                  <circle cx="30" cy="30" r="26" fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="2" strokeDasharray="2 4" />
                  <text x="30" y="11" textAnchor="middle" fontSize="7" fill="#fff" opacity=".7">N</text>
                  <g className="origin-center animate-[sway_4s_ease-in-out_infinite]" style={{ transformBox: 'view-box', '--a': `${(city.seed * 67) % 360}deg` }}><path d="M30 12l5 18h-10z" fill="#fff" /><path d="M30 48l-5-18h10z" fill="#fff" opacity=".4" /></g>
                </svg>
                <p className="text-2xl font-semibold">{unit === 'C' ? city.wind : Math.round(city.wind * 0.621)}<span className="text-sm font-normal text-white/70"> {unit === 'C' ? 'km/h' : 'mph'}</span></p>
              </div>
            </Tile>
            <Tile title="Humidity" i={1}>
              <p className="text-3xl font-semibold">{city.hum}%</p>
              <div className="mt-3 h-2 rounded-full bg-white/20"><div className="h-full origin-left animate-[grow_1s_both] rounded-full bg-sky-200" style={{ width: `${city.hum}%` }} /></div>
              <p className="mt-2 text-sm text-white/70">{city.hum > 80 ? 'Very humid' : city.hum > 60 ? 'A bit humid' : 'Comfortable'}</p>
            </Tile>
            <Tile title="UV index" i={2}>
              <p className="text-3xl font-semibold">{city.uv}</p>
              <div className="relative mt-3 h-2 rounded-full bg-gradient-to-r from-green-300 via-yellow-300 via-60% to-fuchsia-400">
                <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-slate-800 bg-white" style={{ left: `${Math.min(100, (city.uv / 11) * 100)}%` }} />
              </div>
              <p className="mt-2 text-sm text-white/70">{city.uv <= 2 ? 'Low' : city.uv <= 5 ? 'Moderate' : city.uv <= 7 ? 'High' : 'Very high'}</p>
            </Tile>
            <Tile title="Sun" i={3}>
              <svg viewBox="0 0 120 60" className="w-full" aria-hidden="true">
                <path d="M8 54a52 52 0 0 1 104 0" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" strokeDasharray="3 4" />
                <line x1="2" y1="54" x2="118" y2="54" stroke="#fff" strokeOpacity=".4" />
                {f.day && <circle cx={60 - 52 * Math.cos(Math.PI * f.dayPos)} cy={54 - 52 * Math.sin(Math.PI * f.dayPos)} r="6" fill="#ffd45c" className="drop-shadow-[0_0_6px_#ffd45c]" />}
              </svg>
              <p className="flex justify-between text-sm"><span>{city.rise}</span><span>{city.set}</span></p>
            </Tile>
            <Tile title="Pressure" i={4}><p className="text-3xl font-semibold">{f.pressure}</p><p className="text-sm text-white/70">hPa</p></Tile>
            <Tile title="Visibility" i={5}><p className="text-3xl font-semibold">{unit === 'C' ? f.vis : Math.round(f.vis * 0.621 * 10) / 10}<span className="text-sm font-normal text-white/70"> {unit === 'C' ? 'km' : 'mi'}</span></p><p className="mt-1 text-sm text-white/70">{f.vis < 2 ? 'Hard to see far' : f.vis < 8 ? 'Some haze' : 'Clear view'}</p></Tile>
          </div>
        </section>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 text-sm text-white/80">
          <p className="max-w-[620px]">Nimbus is a demo weather app built with React and Tailwind CSS by Nutsa Razmadze. The weather is realistic demo data, and the local times are real.</p>
          <a href={PORTFOLIO_URL} className="glass inline-flex min-h-10 items-center gap-2 !rounded-full px-4 font-medium text-white transition-transform hover:-translate-y-0.5">← Built by Nutsa · Portfolio</a>
        </footer>
      </div>
    </div>
  )
}
