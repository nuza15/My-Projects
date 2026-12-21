import { useState } from 'react'
import Icon, { Star } from './Icons'
import Win from './Win'
import Reveal from './Reveal'
import { PROFILE, SKILLS, LANGUAGES, HOBBIES } from '../data'

const LEVEL = { 3: ['MAX', 10], 2: ['MID', 7], 1: ['NEW', 4] }

function Segs({ n, of = 10, hot }) {
  return (
    <span className="flex flex-1 gap-[3px]">
      {Array.from({ length: of }, (_, i) => (
        <span key={i} className={`h-3.5 flex-1 rounded-[2px] border border-navy transition-all duration-300 ${i < n ? '' : 'bg-white'}`}
          style={i < n ? { background: hot ? '#c8ff2e' : `linear-gradient(180deg,#fff,${i < 4 ? '#22e4ff' : i < 7 ? '#7b2bff' : '#ff2bd6'})`, transitionDelay: `${i * 30}ms` } : undefined} />
      ))}
    </span>
  )
}

export default function Profile() {
  const [hot, setHot] = useState(null)
  return (
    <section id="player" className="py-16 sm:py-24">
      <div className="wrap">
        <Reveal className="mb-10 text-center">
          <h2 className="chrome font-display text-[clamp(44px,9vw,120px)] font-black leading-[0.9] tracking-[-0.03em]">PLAYER 1</h2>
          <p className="mt-4 inline-block rounded-full border-2 border-navy bg-white px-4 py-2 pixel text-[13px]">character stats · hover a skill</p>
        </Reveal>
        <Reveal>
          <Win title="player_1.sav" icon="user" bodyClass="grid gap-5 p-4 sm:p-6 lg:grid-cols-[0.9fr_1.2fr_1fr]">
            {/* character */}
            <div className="holo relative overflow-hidden rounded-xl border-[3px] border-navy p-5">
              <div className="relative mx-auto grid aspect-square w-[70%] max-w-[220px] place-items-center">
                <Star className="absolute inset-0 size-full animate-spin-slow" fill="#ffffff" />
                <span className="chrome relative font-display text-[clamp(64px,9vw,110px)] font-black leading-none">N</span>
              </div>
              <div className="relative mt-4 rounded-lg border-2 border-navy bg-white p-3">
                <p className="font-display text-[22px] font-black">{PROFILE.first.toUpperCase()}</p>
                <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 pixel text-[12px]">
                  <dt className="text-navy/60">CLASS</dt><dd>{PROFILE.role}</dd>
                  <dt className="text-navy/60">HOME</dt><dd>Tbilisi, GE</dd>
                  <dt className="text-navy/60">XP</dt><dd>always learning</dd>
                </dl>
              </div>
              <p className="relative mt-3 rounded-lg border-2 border-navy bg-navy p-3 text-[15px] leading-snug text-lime">"{PROFILE.bio2}"</p>
            </div>

            {/* skills */}
            <div>
              <h3 className="flex items-center gap-2 pixel text-[15px]"><Icon name="code" className="size-5" /> SKILLS</h3>
              <ul className="mt-3 space-y-2">
                {SKILLS.map(([s, l]) => (
                  <li key={s} onPointerEnter={() => setHot(s)} onPointerLeave={() => setHot(null)}
                    className={`flex items-center gap-3 rounded-md px-2 py-1 transition-colors ${hot === s ? 'bg-navy text-white' : ''}`}>
                    <span className="w-[7.5em] shrink-0 text-[15px] font-bold">{s}</span>
                    <Segs n={hot === s ? 10 : LEVEL[l][1]} hot={hot === s} />
                    <span className={`w-9 text-right pixel text-[11px] ${hot === s ? 'text-lime' : 'text-navy/60'}`}>{LEVEL[l][0]}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 pixel text-[11px] text-navy/60">MAX advanced · MID intermediate · NEW learning</p>
            </div>

            {/* languages + perks */}
            <div className="space-y-6">
              <div>
                <h3 className="flex items-center gap-2 pixel text-[15px]"><Icon name="globe" className="size-5" /> LANGUAGE PACKS</h3>
                <ul className="mt-3 space-y-2.5">
                  {LANGUAGES.map((l) => (
                    <li key={l.name} className="flex items-center gap-3">
                      <span className="w-[5.5em] shrink-0 text-[15px] font-bold">{l.name}</span>
                      <Segs n={l.value} />
                      <span className="w-11 text-right pixel text-[11px] text-navy/60">{l.level}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="flex items-center gap-2 pixel text-[15px]"><Star className="size-5" fill="#ff2bd6" /> PERKS</h3>
                <ul className="mt-3 grid grid-cols-2 gap-2">
                  {HOBBIES.map((h, i) => (
                    <li key={h.label} className="flex items-center gap-2 rounded-lg border-2 border-navy bg-white p-2 text-[14px] font-bold leading-tight transition-transform hover:-rotate-2 hover:scale-105">
                      <span className="grid size-9 shrink-0 place-items-center rounded-md border-2 border-navy" style={{ background: ['#c8ff2e', '#ff2bd6', '#22e4ff', '#b49bff'][i] }}>
                        <Icon name={h.icon} className="size-5" />
                      </span>
                      {h.label}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Win>
        </Reveal>
      </div>
    </section>
  )
}
