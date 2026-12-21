import { BARS } from './tracks'

// A tiny step sequencer built on the Web Audio API. It plays drums, bass, pads and a
// melody for the current track, scheduling notes a little ahead for steady timing.
const hz = (m) => 440 * 2 ** ((m - 69) / 12)

function rng(seed) {
  let s = seed >>> 0
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
}

// Builds a deterministic arrangement from the track's seed.
function compose(t) {
  const r = rng(t.seed)
  const deg = (d) => t.root + 12 * Math.floor(d / t.scale.length) + t.scale[((d % t.scale.length) + t.scale.length) % t.scale.length]
  const motif = Array.from({ length: 16 }, () => (r() < 0.55 ? Math.floor(r() * 7) : null))
  const answer = motif.map((n) => (n === null ? (r() < 0.3 ? Math.floor(r() * 7) : null) : n + (r() < 0.4 ? 2 : 0)))
  return { deg, motif, answer }
}

const DRUMS = {
  lofi: { k: [0, 7, 10], s: [4, 12], h: [0, 2, 4, 6, 8, 10, 12, 14], swing: 0.12 },
  synthwave: { k: [0, 4, 8, 12], s: [4, 12], h: [2, 6, 10, 14], swing: 0 },
  house: { k: [0, 4, 8, 12], s: [4, 12], h: [2, 6, 10, 14, 15], swing: 0.04 },
  soft: { k: [0, 10], s: [8], h: [0, 4, 8, 12], swing: 0.08 },
  chip: { k: [0, 6, 8], s: [4, 12], h: [0, 2, 4, 6, 8, 10, 12, 14], swing: 0 },
  none: { k: [], s: [], h: [], swing: 0 },
}

export class Engine {
  constructor() {
    this.ctx = null
    this.track = null
    this.step = 0
    this.volume = 0.8
    this.onEnd = () => {}
  }

  init() {
    if (this.ctx) return
    const ctx = (this.ctx = new (window.AudioContext || window.webkitAudioContext)())
    this.master = ctx.createGain()
    this.master.gain.value = this.volume
    this.comp = ctx.createDynamicsCompressor()
    this.analyser = ctx.createAnalyser()
    this.analyser.fftSize = 256
    this.analyser.smoothingTimeConstant = 0.8
    this.master.connect(this.comp).connect(this.analyser).connect(ctx.destination)
    const len = ctx.sampleRate
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = this.noise.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
    this.timer = setInterval(() => this.tick(), 25)
  }

  load(track, at = 0) {
    this.init()
    if (this.bus) { const old = this.bus; old.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02); setTimeout(() => old.disconnect(), 300) }
    this.bus = this.ctx.createGain()
    this.bus.connect(this.master)
    this.track = track
    this.song = compose(track)
    this.sd = 60 / track.bpm / 4
    this.total = BARS * 16
    this.seek(at)
  }

  seek(sec) {
    if (!this.track) return
    this.step = Math.max(0, Math.min(this.total - 1, Math.floor(sec / this.sd)))
    this.next = this.ctx.currentTime + 0.05
    this.start = this.next - this.step * this.sd
  }

  position() { return this.ctx && this.track ? Math.max(0, Math.min(this.total * this.sd, this.ctx.currentTime - this.start)) : 0 }
  play() { this.init(); return this.ctx.resume() }
  pause() { return this.ctx?.suspend() }
  setVolume(v) { this.volume = v; if (this.master) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.03) }

  tick() {
    const { ctx } = this
    if (!this.track || ctx.state !== 'running') return
    while (this.next < ctx.currentTime + 0.12) {
      if (this.step >= this.total) { this.track = null; this.onEnd(); return }
      this.play16(this.step, this.next)
      this.step++
      this.next += this.sd
    }
  }

  play16(step, time) {
    const t = this.track, { deg, motif, answer } = this.song
    const bar = Math.floor(step / 16), s = step % 16
    const chord = t.prog[bar % t.prog.length]
    const dr = DRUMS[t.drums]
    const at = time + (s % 2 ? dr.swing * this.sd : 0)
    const intro = bar < 2, outro = bar >= BARS - 1

    if (!intro || bar === 1) {
      if (dr.k.includes(s)) this.kick(at)
      if (dr.s.includes(s) && !intro) this.snare(at, t.drums === 'chip')
    }
    if (dr.h.includes(s)) this.hat(at, s % 4 === 2 ? 0.09 : 0.05)

    if (s === 0) this.pad([0, 2, 4].map((i) => deg(chord + i) + 12), at, this.sd * 16, t.drums === 'none' ? 0.07 : 0.045)
    if (!intro && (s % 4 === 0 || (t.bpm > 110 && s % 4 === 2))) this.bass(deg(chord) - 12, at, this.sd * (t.bpm > 110 ? 1.6 : 3))
    if (bar >= 4 && !outro) {
      const line = bar % 4 === 3 ? answer : motif
      const n = line[s]
      if (n !== null && n !== undefined) this.lead(deg(chord + n) + 12, at, this.sd * (s % 4 === 0 ? 2.5 : 1.3), t.lead)
    }
  }

  env(g, time, peak, a, dur) {
    g.gain.setValueAtTime(0.0001, time)
    g.gain.exponentialRampToValueAtTime(peak, time + a)
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur)
  }

  kick(time) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain()
    o.frequency.setValueAtTime(150, time)
    o.frequency.exponentialRampToValueAtTime(42, time + 0.18)
    this.env(g, time, 0.9, 0.004, 0.32)
    o.connect(g).connect(this.bus); o.start(time); o.stop(time + 0.35)
  }

  noiseHit(time, type, freq, peak, dur) {
    const n = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain()
    n.buffer = this.noise; f.type = type; f.frequency.value = freq
    this.env(g, time, peak, 0.002, dur)
    n.connect(f).connect(g).connect(this.bus); n.start(time, Math.random() * 0.5); n.stop(time + dur + 0.02)
  }

  snare(time, chip) { this.noiseHit(time, 'bandpass', chip ? 3000 : 1800, 0.35, chip ? 0.09 : 0.18) }
  hat(time, v) { this.noiseHit(time, 'highpass', 7500, v, 0.05) }

  bass(m, time, dur) {
    const o = this.ctx.createOscillator(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain()
    o.type = 'sawtooth'; o.frequency.value = hz(m)
    f.type = 'lowpass'; f.frequency.setValueAtTime(900, time); f.frequency.exponentialRampToValueAtTime(180, time + dur)
    this.env(g, time, 0.28, 0.01, dur)
    o.connect(f).connect(g).connect(this.bus); o.start(time); o.stop(time + dur + 0.05)
  }

  lead(m, time, dur, type) {
    const o = this.ctx.createOscillator(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain()
    o.type = type; o.frequency.value = hz(m)
    f.type = 'lowpass'; f.frequency.value = type === 'sine' ? 6000 : 2600
    this.env(g, time, type === 'sine' || type === 'triangle' ? 0.2 : 0.09, 0.015, dur)
    o.connect(f).connect(g).connect(this.bus); o.start(time); o.stop(time + dur + 0.05)
    // a quiet echo for space
    const e = this.ctx.createOscillator(), eg = this.ctx.createGain()
    e.type = type; e.frequency.value = hz(m)
    this.env(eg, time + this.sd * 3, type === 'sawtooth' || type === 'square' ? 0.025 : 0.06, 0.015, dur)
    e.connect(eg).connect(this.bus); e.start(time + this.sd * 3); e.stop(time + this.sd * 3 + dur + 0.05)
  }

  pad(notes, time, dur, peak) {
    notes.forEach((m, i) => {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain()
      o.type = 'sine'; o.frequency.value = hz(m); o.detune.value = i * 4 - 4
      g.gain.setValueAtTime(0.0001, time)
      g.gain.exponentialRampToValueAtTime(peak, time + dur * 0.3)
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur)
      o.connect(g).connect(this.bus); o.start(time); o.stop(time + dur + 0.05)
    })
  }
}
