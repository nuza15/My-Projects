import { useEffect, useRef, useState } from 'react'
import Icon from './Icons'
import Win from './Win'

// Three tiny chiptunes, played with the Web Audio API (no audio files).
const TRACKS = [
  { name: 'react_rave.mid', bpm: 132, notes: [72, 76, 79, 84, 79, 76, 72, 0, 74, 77, 81, 86, 81, 77, 74, 0], bass: [48, 48, 53, 55] },
  { name: 'tbilisi_nights.mid', bpm: 112, notes: [69, 0, 72, 76, 74, 72, 69, 0, 67, 0, 71, 74, 72, 71, 67, 0], bass: [45, 41, 43, 40] },
  { name: 'stitch_n_spike.mid', bpm: 144, notes: [76, 79, 83, 81, 79, 76, 74, 76, 0, 74, 72, 74, 76, 0, 79, 0], bass: [52, 47, 48, 50] },
]
const hz = (m) => 440 * 2 ** ((m - 69) / 12)

function blip(ctx, midi, type, vol, dur) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime
  o.type = type; o.frequency.value = hz(midi)
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02)
}

export default function Player() {
  const [track, setTrack] = useState(0)
  const [on, setOn] = useState(false)
  const [bars, setBars] = useState(() => Array(14).fill(12))
  const [err, setErr] = useState('')
  const ctx = useRef(null), timer = useRef(null), step = useRef(0)

  useEffect(() => {
    clearInterval(timer.current)
    if (!on) { setBars(Array(14).fill(12)); return }
    const t = TRACKS[track]
    timer.current = setInterval(() => {
      const c = ctx.current, s = step.current
      const n = t.notes[s % t.notes.length]
      if (n) blip(c, n, 'square', 0.045, 0.16)
      if (s % 2 === 0) blip(c, t.bass[Math.floor(s / 4) % t.bass.length], 'triangle', 0.09, 0.24)
      step.current++
      setBars((b) => b.map(() => 15 + Math.random() * 85))
    }, 60000 / t.bpm / 2)
    return () => clearInterval(timer.current)
  }, [on, track])

  const toggle = async () => {
    try {
      ctx.current ||= new (window.AudioContext || window.webkitAudioContext)()
      await ctx.current.resume()
      setOn((v) => !v); setErr('')
    } catch { setErr('Sound is blocked here, but the bars still dance.'); setOn((v) => !v) }
  }

  return (
    <Win title="nutsa_mix.mp3" icon="play" bodyClass="p-3">
      <div className="rounded-lg border-2 border-navy bg-navy p-3 text-lime">
        <div className="flex items-center justify-between pixel text-[12px]">
          <span className="truncate">{String(track + 1).padStart(2, '0')}. {TRACKS[track].name}</span>
          <span className={on ? 'animate-blink' : 'opacity-50'}>{on ? 'PLAY' : 'STOP'}</span>
        </div>
        <div className="mt-3 flex h-16 items-end gap-[3px]">
          {bars.map((h, i) => (
            <span key={i} className="flex-1 rounded-t-[2px] transition-[height] duration-100" style={{ height: `${h}%`, background: `linear-gradient(0deg,#c8ff2e,${i % 3 ? '#22e4ff' : '#ff2bd6'})` }} />
          ))}
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <button type="button" onClick={toggle} aria-label={on ? 'Pause' : 'Play'} className="glossy !min-h-11 !px-4" style={{ '--g': 'var(--color-pink)' }}>
          <Icon name={on ? 'pause' : 'play'} className="size-4 fill-navy" />
        </button>
        <button type="button" onClick={() => { setTrack((t) => (t + 1) % TRACKS.length); step.current = 0 }} aria-label="Next track" className="glossy !min-h-11 !px-4" style={{ '--g': 'var(--color-cyan)' }}>
          <Icon name="next" className="size-4 fill-navy" />
        </button>
        <p className="ml-1 text-[13px] leading-tight text-navy/70">{err || 'Press play for a chiptune made in code.'}</p>
      </div>
    </Win>
  )
}
