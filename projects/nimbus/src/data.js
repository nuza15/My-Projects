// Demo weather: believable numbers generated from each city's typical December weather.
// cond: clear | partly | cloudy | rain | storm | snow | fog
export const CITIES = [
  { id: 'tbilisi', name: 'Tbilisi', country: 'Georgia', tz: 'Asia/Tbilisi', base: 6, swing: 5, cond: 'partly', hum: 68, wind: 9, uv: 2, rise: '08:05', set: '17:22', seed: 1 },
  { id: 'batumi', name: 'Batumi', country: 'Georgia', tz: 'Asia/Tbilisi', base: 10, swing: 3, cond: 'rain', hum: 86, wind: 16, uv: 1, rise: '08:17', set: '17:38', seed: 2 },
  { id: 'kazbegi', name: 'Stepantsminda', country: 'Georgia', tz: 'Asia/Tbilisi', base: -6, swing: 4, cond: 'snow', hum: 80, wind: 21, uv: 1, rise: '08:02', set: '17:18', seed: 3 },
  { id: 'reykjavik', name: 'Reykjavík', country: 'Iceland', tz: 'Atlantic/Reykjavik', base: -1, swing: 2, cond: 'snow', hum: 78, wind: 28, uv: 0, rise: '11:20', set: '15:30', seed: 4 },
  { id: 'london', name: 'London', country: 'United Kingdom', tz: 'Europe/London', base: 8, swing: 3, cond: 'fog', hum: 90, wind: 12, uv: 0, rise: '08:03', set: '15:54', seed: 5 },
  { id: 'newyork', name: 'New York', country: 'United States', tz: 'America/New_York', base: 3, swing: 4, cond: 'cloudy', hum: 64, wind: 19, uv: 1, rise: '07:17', set: '16:32', seed: 6 },
  { id: 'dubai', name: 'Dubai', country: 'UAE', tz: 'Asia/Dubai', base: 24, swing: 6, cond: 'clear', hum: 55, wind: 11, uv: 6, rise: '07:00', set: '17:33', seed: 7 },
  { id: 'bangkok', name: 'Bangkok', country: 'Thailand', tz: 'Asia/Bangkok', base: 29, swing: 5, cond: 'storm', hum: 74, wind: 14, uv: 8, rise: '06:37', set: '17:54', seed: 8 },
  { id: 'tokyo', name: 'Tokyo', country: 'Japan', tz: 'Asia/Tokyo', base: 9, swing: 5, cond: 'clear', hum: 45, wind: 10, uv: 2, rise: '06:46', set: '16:31', seed: 9 },
  { id: 'sydney', name: 'Sydney', country: 'Australia', tz: 'Australia/Sydney', base: 24, swing: 5, cond: 'partly', hum: 62, wind: 17, uv: 11, rise: '05:41', set: '20:04', seed: 10 },
]

export const LABEL = { clear: 'Clear', partly: 'Partly cloudy', cloudy: 'Cloudy', rain: 'Light rain', storm: 'Thunderstorms', snow: 'Snow', fog: 'Fog' }
const NEAR = { clear: ['clear', 'partly'], partly: ['partly', 'clear', 'cloudy'], cloudy: ['cloudy', 'partly', 'rain'], rain: ['rain', 'cloudy', 'storm'], storm: ['storm', 'rain', 'cloudy'], snow: ['snow', 'cloudy', 'snow'], fog: ['fog', 'cloudy', 'partly'] }

function rng(seed) { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280) }

// Local time parts for a city's time zone.
export function localNow(tz, date = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' }).formatToParts(date).map((x) => [x.type, x.value]))
  return { h: +p.hour, m: +p.minute, wd: p.weekday }
}
const mins = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m }

export function forecast(c, now = new Date()) {
  const r = rng(c.seed + now.getUTCDate())
  const { h, m } = localNow(c.tz, now)
  const at = (hour) => c.base + c.swing * Math.sin(((hour - 9) / 24) * Math.PI * 2) + (r() - 0.5) * 1.2
  const rise = mins(c.rise), set = mins(c.set), nowMin = h * 60 + m
  const isDay = (min) => min >= rise && min < set
  const hourly = Array.from({ length: 25 }, (_, i) => {
    const hr = (h + i) % 24
    const cond = i < 3 ? c.cond : NEAR[c.cond][Math.floor(r() * 3)]
    return { label: i === 0 ? 'Now' : `${String(hr).padStart(2, '0')}`, t: i === 0 ? at(h + m / 60) : at(hr), cond, day: isDay(hr * 60 + 30), rain: ['rain', 'storm', 'snow'].includes(cond) ? Math.round(40 + r() * 50) : Math.round(r() * 15) }
  })
  const wds = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const start = wds.indexOf(localNow(c.tz, now).wd)
  const daily = Array.from({ length: 7 }, (_, i) => {
    const drift = (r() - 0.5) * 6
    const hi = c.base + c.swing + drift, lo = c.base - c.swing + drift - r() * 2
    return { label: i === 0 ? 'Today' : wds[(start + i) % 7], hi, lo, cond: i === 0 ? c.cond : NEAR[c.cond][Math.floor(r() * 3)], rain: Math.round(r() * 80) }
  })
  const t = hourly[0].t
  return {
    t, feels: t - (c.wind > 15 ? 3 : 1) + (c.hum > 80 && t > 20 ? 3 : 0), hourly, daily,
    hi: Math.max(daily[0].hi, t), lo: Math.min(daily[0].lo, t),
    day: isDay(nowMin), dayPos: Math.max(0, Math.min(1, (nowMin - rise) / (set - rise))),
    pressure: 1008 + Math.round(r() * 20), vis: c.cond === 'fog' ? 0.8 : c.cond === 'rain' || c.cond === 'snow' ? 6 : 10,
  }
}
