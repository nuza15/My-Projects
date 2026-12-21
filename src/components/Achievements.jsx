import { useEffect, useRef, useState } from 'react'
import Icon, { Star } from './Icons'
import Win from './Win'
import Reveal from './Reveal'
import { burst } from './Effects'
import { EXPERIENCE } from '../data'

const COLORS = ['#c8ff2e', '#ff2bd6', '#22e4ff', '#ff9a3c', '#b49bff']

export default function Achievements() {
  const list = useRef(null)
  const [open, setOpen] = useState(0)
  const [toast, setToast] = useState(null)
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

  // unlock the achievements one by one once the list scrolls into view
  useEffect(() => {
    const el = list.current
    if (reduce) { setOpen(EXPERIENCE.points.length); return }
    let timer
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      let n = 0
      timer = setInterval(() => {
        n++; setOpen(n); setToast({ n, key: Date.now() })
        if (n >= EXPERIENCE.points.length) clearInterval(timer)
      }, 650)
    }, { threshold: 0.3 })
    io.observe(el)
    return () => { io.disconnect(); clearInterval(timer) }
  }, [reduce])

  const celebrate = (i, e) => {
    const r = e.currentTarget.getBoundingClientRect()
    burst(r.left + 40, r.top + r.height / 2, 16)
    setOpen((o) => Math.max(o, i + 1))
    setToast({ n: i + 1, key: Date.now() })
  }

  const done = Math.min(open, EXPERIENCE.points.length)
  return (
    <section id="achievements" className="py-16 sm:py-24">
      <div className="wrap">
        <Reveal className="mb-10 text-center">
          <h2 className="chrome font-display text-[clamp(30px,7.6vw,116px)] font-black leading-[0.9] tracking-[-0.03em]">ACHIEVEMENTS</h2>
          <p className="mt-4 inline-block rounded-full border-2 border-navy bg-white px-4 py-2 pixel text-[13px]">experience · click one to celebrate</p>
        </Reveal>
        <Reveal>
          <Win title="quest_log.txt" icon="trophy" bodyClass="p-4 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-dashed border-navy/40 pb-4">
              <div>
                <p className="pixel text-[13px] text-pink">QUEST COMPLETE · {EXPERIENCE.year}</p>
                <h3 className="mt-1 font-display text-[clamp(26px,3.6vw,42px)] font-black leading-tight">{EXPERIENCE.place}</h3>
                <p className="text-[17px] font-bold text-violet">{EXPERIENCE.role}</p>
              </div>
              <div className="w-full max-w-[260px]">
                <p className="flex justify-between pixel text-[12px]"><span>UNLOCKED</span><span>{done}/{EXPERIENCE.points.length}</span></p>
                <div className="mt-1 h-5 overflow-hidden rounded-full border-2 border-navy bg-white">
                  <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${(done / EXPERIENCE.points.length) * 100}%`, background: 'linear-gradient(90deg,#22e4ff,#c8ff2e,#ff2bd6)' }} />
                </div>
              </div>
            </div>
            <ul ref={list} className="mt-5 grid gap-3 md:grid-cols-2">
              {EXPERIENCE.points.map((p, i) => {
                const on = i < open
                return (
                  <li key={p.badge} className={i === 4 ? 'md:col-span-2' : ''}>
                    <button type="button" onClick={(e) => celebrate(i, e)}
                      className={`flex h-full w-full items-start gap-4 rounded-xl border-2 border-navy p-4 text-left transition-all duration-500 hover:-translate-y-1 hover:shadow-[4px_4px_0_#0b0730] ${on ? 'bg-white' : 'bg-white/60 grayscale'}`}>
                      <span className={`relative grid size-14 shrink-0 place-items-center rounded-full border-[3px] border-navy transition-transform duration-500 ${on ? 'scale-100' : 'scale-90'}`} style={{ background: on ? COLORS[i] : '#d9dcef' }}>
                        <Icon name={p.icon} className="size-7" />
                        {on && <Star className="absolute -right-1 -top-1 size-5" fill="#ffffff" />}
                      </span>
                      <span>
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-[17px] font-black">{p.badge}</span>
                          <span className={`rounded-full border-2 border-navy px-2 py-0.5 pixel text-[10px] ${on ? 'bg-lime' : 'bg-white'}`}>{on ? 'UNLOCKED' : 'LOCKED'}</span>
                        </span>
                        <span className="mt-1 block text-[15.5px] leading-relaxed text-navy/85">{p.text}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </Win>
        </Reveal>
      </div>

      {toast && (
        <div key={toast.key} role="status" className="fixed bottom-20 left-1/2 z-[80] w-max max-w-[92vw] -translate-x-1/2">
          <div className="flex items-center gap-3 rounded-full border-[3px] border-navy bg-navy py-2 pl-2 pr-5 text-white shadow-[6px_6px_0_#ff2bd6] [animation:pop_2.6s_ease-in-out_forwards]">
            <span className="grid size-10 place-items-center rounded-full bg-lime text-navy"><Icon name="trophy" className="size-5" /></span>
            <span>
              <span className="block pixel text-[11px] text-lime">ACHIEVEMENT UNLOCKED</span>
              <span className="block font-display text-[15px] font-bold">{EXPERIENCE.points[toast.n - 1].badge}</span>
            </span>
          </div>
        </div>
      )}
    </section>
  )
}
