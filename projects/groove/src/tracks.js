// Every track is generated live in the browser by the synth in engine.js: no audio files.
// scale: semitone steps from the root. prog: chord roots as scale degrees, one per bar.
const MINOR = [0, 2, 3, 5, 7, 8, 10]
const MAJOR = [0, 2, 4, 5, 7, 9, 11]
const DORIAN = [0, 2, 3, 5, 7, 9, 10]
const PENTA = [0, 2, 4, 7, 9, 12, 14]

export const TRACKS = [
  { id: 'tram', title: 'Midnight Tram', artist: 'Low Lamps', mood: 'Chill', bpm: 78, root: 45, scale: MINOR, prog: [0, 5, 3, 4], lead: 'triangle', drums: 'lofi', seed: 3, colors: ['#7c5cff', '#ff7ac6', '#1b1640'] },
  { id: 'bloom', title: 'Neon Bloom', artist: 'Kiko Wave', mood: 'Hype', bpm: 104, root: 41, scale: MINOR, prog: [0, 5, 2, 6], lead: 'sawtooth', drums: 'synthwave', seed: 7, colors: ['#ff3d81', '#ffb547', '#2a0c2e'] },
  { id: 'rooftops', title: 'Tbilisi Rooftops', artist: 'Mtkvari', mood: 'Chill', bpm: 118, root: 43, scale: DORIAN, prog: [0, 3, 4, 3], lead: 'square', drums: 'house', seed: 11, colors: ['#22d3a6', '#3b82f6', '#06212a'] },
  { id: 'moons', title: 'Paper Moons', artist: 'Ivy Ray', mood: 'Dreamy', bpm: 90, root: 48, scale: MAJOR, prog: [0, 4, 5, 3], lead: 'sine', drums: 'soft', seed: 19, colors: ['#a5b4fc', '#f9a8d4', '#1a1b3a'] },
  { id: 'static', title: 'Static Hearts', artist: 'Volt Club', mood: 'Hype', bpm: 128, root: 40, scale: MINOR, prog: [0, 0, 5, 6], lead: 'sawtooth', drums: 'house', seed: 23, colors: ['#f43f5e', '#8b5cf6', '#1f0a1a'] },
  { id: 'orbit', title: 'Slow Orbit', artist: 'Halo Field', mood: 'Dreamy', bpm: 70, root: 38, scale: PENTA, prog: [0, 3, 1, 4], lead: 'sine', drums: 'none', seed: 31, colors: ['#38bdf8', '#c084fc', '#071526'] },
  { id: 'arcade', title: 'Glass Arcade', artist: 'Bit Garden', mood: 'Hype', bpm: 140, root: 47, scale: PENTA, prog: [0, 2, 3, 1], lead: 'square', drums: 'chip', seed: 41, colors: ['#a3e635', '#22d3ee', '#0c1a12'] },
  { id: 'velvet', title: 'Velvet Signal', artist: 'Nia Moss', mood: 'Chill', bpm: 84, root: 44, scale: DORIAN, prog: [0, 6, 3, 4], lead: 'triangle', drums: 'lofi', seed: 53, colors: ['#fb923c', '#e879f9', '#22101a'] },
]

export const BARS = 16
export const stepDur = (t) => 60 / t.bpm / 4
export const duration = (t) => BARS * 16 * stepDur(t)
