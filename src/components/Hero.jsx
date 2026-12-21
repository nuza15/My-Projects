import { useEffect, useRef } from 'react'
import Icon, { Star } from './Icons'
import Win, { useDrag } from './Win'
import Player from './Player'
import { PROFILE } from '../data'

function Sticker({ className = '', children, label }) {
  const [ref, down] = useDrag()
  return (
    <div ref={ref} onPointerDown={down} aria-label={label} className={`sticker relative z-10 cursor-grab touch-none select-none ${className}`}>
      {children}
    </div>
  )
}

const BURST = 'polygon(50% 0%,61% 18%,82% 8%,80% 30%,100% 35%,86% 52%,100% 68%,79% 72%,82% 93%,61% 84%,50% 100%,39% 84%,18% 93%,21% 72%,0% 68%,14% 52%,0% 35%,20% 30%,18% 8%,39% 18%)'

export default function Hero() {
  const tilt = useRef(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const move = (e) => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5
      if (tilt.current) tilt.current.style.transform = `rotateX(${y * -18}deg) rotateY(${x * 24}deg)`
    }
    addEventListener('pointermove', move)
    return () => removeEventListener('pointermove', move)
  }, [])

  return (
    <section id="top" className="relative min-h-svh overflow-x-clip pb-20 pt-6 sm:pt-10">
      <div className="wrap relative">
        <p className="pixel inline-block rounded-md border-2 border-navy bg-navy px-3 py-1.5 text-[13px] text-lime shadow-[4px_4px_0_#ff2bd6]">
          C:\NUTSA\PORTFOLIO&gt; hello world<span className="animate-blink">_</span>
        </p>

        {/* the giant chrome name */}
        <div className="mt-8 text-center [perspective:900px] sm:mt-4">
          <div ref={tilt} className="transition-transform duration-200 ease-out [transform-style:preserve-3d]">
            <h1 className="chrome font-display text-[clamp(72px,18vw,250px)] font-black leading-[0.82] tracking-[-0.04em]">
              NUTSA
            </h1>
            <p className="mt-2 font-display text-[clamp(26px,6.4vw,86px)] font-black leading-none text-navy [text-shadow:3px_3px_0_#ff2bd6,-2px_-2px_0_#22e4ff]">
              RAZMADZE
            </p>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <span className="glossy pointer-events-none !text-[15px]" style={{ '--g': 'linear-gradient(90deg,#ff2bd6,#7b2bff)' }}>
              <span className="text-white [text-shadow:0_1px_0_#0b0730]">{PROFILE.role}</span>
            </span>
            <span className="pixel rounded-full border-2 border-navy bg-white px-4 py-2 text-[13px]">
              <Icon name="pin" className="mr-1 inline size-4 align-[-3px]" />{PROFILE.location}
            </span>
          </div>
        </div>

        {/* draggable stickers: scattered on desktop, a row on phones */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 md:contents">
          <Sticker label="Sticker: hire me" className="md:!absolute md:left-[2%] md:top-[24%] md:-rotate-12">
            <div className="grid size-28 place-items-center bg-lime text-center font-display text-[15px] font-black leading-tight md:size-36 md:text-[18px]" style={{ clipPath: BURST }}>
              HIRE<br />ME!
            </div>
          </Sticker>
          <Sticker label="Sticker: ten out of ten" className="md:!absolute md:right-[1%] md:top-[30%] md:rotate-12">
            <div className="grid size-24 animate-spin-slow place-items-center rounded-full border-[3px] border-navy bg-pink md:size-32">
              <span className="font-display text-[22px] font-black text-white md:text-[30px]">10/10</span>
            </div>
          </Sticker>
          <Sticker label="Sticker: React" className="md:!absolute md:right-[14%] md:top-[56%] md:-rotate-6">
            <div className="rounded-2xl border-[3px] border-navy bg-cyan px-4 py-2 pixel text-[16px] md:text-[20px]">&lt;React /&gt;</div>
          </Sticker>
          <Sticker label="Sticker: star" className="md:!absolute md:right-[30%] md:top-[-2%]">
            <Star className="size-16 md:size-24" fill="#ffffff" />
          </Sticker>
        </div>

        <div className="mt-12 grid items-start gap-6 md:grid-cols-[1.1fr_1fr] lg:mx-12">
          <Win title="about_me.txt" icon="user" className="md:-rotate-1">
            <p className="font-display text-[clamp(20px,2.2vw,26px)] font-bold leading-snug">
              Hi! I'm {PROFILE.first}, a {PROFILE.role} who loves bright, playful interfaces.
            </p>
            <p className="mt-3 text-[16.5px] leading-relaxed text-navy/80">{PROFILE.bio} {PROFILE.bio2}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href="#projects" className="glossy">See projects <Icon name="arrow" className="size-4" /></a>
              <a href={`mailto:${PROFILE.email}`} className="glossy" style={{ '--g': 'var(--color-cyan)' }}><Icon name="mail" className="size-4" /> Email me</a>
            </div>
          </Win>
          <div className="md:mt-10 md:rotate-1"><Player /></div>
        </div>
        <p className="mt-6 text-center pixel text-[12px] text-navy/70">tip: drag the windows and stickers around</p>
      </div>
    </section>
  )
}
