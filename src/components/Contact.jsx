import { useEffect, useState } from 'react'
import Icon, { Star } from './Icons'
import Win from './Win'
import Reveal from './Reveal'
import { PROFILE, SOCIALS } from '../data'

const ICON_BG = { github: '#c8ff2e', linkedin: '#22e4ff', instagram: '#ff2bd6', facebook: '#b49bff' }

export default function Contact() {
  const [name, setName] = useState('')
  const [msg, setMsg] = useState('')
  const [copied, setCopied] = useState('')
  const [visits, setVisits] = useState(null)

  // a tiny "visitor counter" that counts your own visits in this browser
  useEffect(() => {
    try {
      const n = (+localStorage.getItem('nutsa-visits') || 0) + 1
      localStorage.setItem('nutsa-visits', String(n))
      setVisits(n)
    } catch { /* storage blocked: no counter */ }
  }, [])

  const copy = async () => {
    try { await navigator.clipboard.writeText(PROFILE.email); setCopied('Copied!') } catch { setCopied('Select the address to copy') }
    setTimeout(() => setCopied(''), 2000)
  }
  const mailto = `mailto:${PROFILE.email}?subject=${encodeURIComponent(`Hi Nutsa${name ? `, from ${name}` : ''}`)}&body=${encodeURIComponent(msg)}`

  return (
    <section id="contact" className="py-16 sm:py-24">
      <div className="wrap">
        <Reveal className="mb-10 text-center">
          <h2 className="chrome font-display text-[clamp(56px,13vw,170px)] font-black leading-[0.85] tracking-[-0.04em]">SAY HI!</h2>
        </Reveal>
        <div className="grid items-start gap-6 md:grid-cols-[0.85fr_1.15fr] [&>*]:min-w-0">
          <Reveal>
            <Win title="buddy_list.exe" icon="user" bodyClass="p-3">
              <p className="px-1 pixel text-[12px] text-navy/60">ONLINE ({SOCIALS.length})</p>
              <ul className="mt-2 space-y-2">
                {SOCIALS.map((s) => (
                  <li key={s.name}>
                    <a href={s.href} target="_blank" rel="noopener" className="flex min-h-14 items-center gap-3 rounded-lg border-2 border-navy bg-white p-2 transition-transform hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#0b0730]">
                      <span className="grid size-10 shrink-0 place-items-center rounded-md border-2 border-navy" style={{ background: ICON_BG[s.icon] }}><Icon name={s.icon} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold">{s.name}</span>
                        <span className="block truncate text-[13px] text-navy/65">{s.handle} · {s.status}</span>
                      </span>
                      <span className="relative mr-1 flex size-3">
                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-lime" />
                        <span className="relative inline-flex size-3 rounded-full border border-navy bg-lime" />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </Win>
          </Reveal>
          <Reveal delay={100}>
            <Win title="new_message.txt" icon="mail" bodyClass="p-4 sm:p-5">
              <form onSubmit={(e) => e.preventDefault()} className="space-y-3">
                <label className="block">
                  <span className="pixel text-[12px]">TO</span>
                  <span className="mt-1 flex flex-wrap items-center gap-2 rounded-lg border-2 border-navy bg-white px-3 py-2.5 font-bold">
                    <span className="break-all">{PROFILE.email}</span>
                    <button type="button" onClick={copy} className="ml-auto inline-flex min-h-9 items-center gap-1.5 rounded-full border-2 border-navy bg-lime px-3 text-[13px]">
                      <Icon name={copied === 'Copied!' ? 'check' : 'copy'} className="size-4" /> {copied || 'Copy'}
                    </button>
                  </span>
                </label>
                <label className="block">
                  <span className="pixel text-[12px]">FROM</span>
                  <input id="from" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="mt-1 w-full rounded-lg border-2 border-navy bg-white px-3 py-2.5 text-[16px] outline-none focus:shadow-[4px_4px_0_#ff2bd6]" />
                </label>
                <label className="block">
                  <span className="pixel text-[12px]">MESSAGE</span>
                  <textarea id="message" value={msg} onChange={(e) => setMsg(e.target.value)} rows={4} placeholder="Hi Nutsa! I have a project..." className="mt-1 w-full resize-y rounded-lg border-2 border-navy bg-white px-3 py-2.5 text-[16px] outline-none focus:shadow-[4px_4px_0_#ff2bd6]" />
                </label>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a href={mailto} className="glossy" style={{ '--g': 'linear-gradient(90deg,#ff2bd6,#7b2bff)' }}>
                    <span className="flex items-center gap-2 text-white [text-shadow:0_1px_0_#0b0730]"><Icon name="send" className="size-4" /> Send</span>
                  </a>
                  <p className="text-[13px] text-navy/65">Opens your email app with the message filled in.</p>
                </div>
              </form>
            </Win>
          </Reveal>
        </div>

        <footer className="mt-16 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center pixel text-[12px] text-white">
          <span>© {new Date().getFullYear()} {PROFILE.first} {PROFILE.last}</span>
          <span className="flex items-center gap-1"><Star className="size-3" fill="#c8ff2e" /> made with React + Tailwind in Tbilisi</span>
          {visits && <span>you've visited {String(visits).padStart(4, '0')} times</span>}
        </footer>
      </div>
    </section>
  )
}
