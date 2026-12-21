// Little illustrated landscapes for each kind of place.
export default function Scene({ kind, sky = '#bfe3ff', accent = '#ff6b57' }) {
  const s = {
    mountain: <>
      <path d="M0 150 70 50l40 50 40-70 90 120z" fill="#4f6d8f" />
      <path d="M150 30l22 30-12-4-10 10-8-12-14 6z M70 50l14 20-10-2-6 6-6-8-8 4z" fill="#fff" />
      <path d="M0 150c60-20 120-18 240 0v50H0z" fill="#6fbf73" />
      <rect x="160" y="105" width="18" height="22" fill="#fff" /><path d="M156 105h26l-13-12z" fill={accent} />
    </>,
    wine: <>
      <path d="M0 120c50-25 120-30 240-10v90H0z" fill="#8bc47a" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M-10 ${135 + i * 14}c80-12 160-12 260 0`} stroke="#4f8a3f" strokeWidth="5" fill="none" />)}
      <circle cx="190" cy="60" r="20" fill={accent} /><circle cx="176" cy="74" r="14" fill="#7d2a52" /><circle cx="200" cy="80" r="12" fill="#7d2a52" />
    </>,
    city: <>
      {[[10, 80, 30], [44, 60, 28], [76, 95, 34], [114, 45, 26], [144, 75, 32], [180, 58, 26], [210, 90, 30]].map(([x, y, w], i) => (
        <rect key={i} x={x} y={y} width={w} height={200} rx="3" fill={i % 2 ? '#2f5a8a' : '#3f73ad'} />
      ))}
      <path d="M120 45V20M112 28h16" stroke={accent} strokeWidth="4" />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={16 + (i % 8) * 28} y={100 + Math.floor(i / 8) * 22} width="6" height="8" fill="#ffd23f" />)}
      <path d="M0 160c60-10 180-10 240 0v40H0z" fill="#4aa8ff" />
    </>,
    sea: <>
      <circle cx="170" cy="70" r="30" fill="#ffd23f" />
      <path d="M0 115h240v85H0z" fill="#3a8ee6" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${-20 + i * 30} ${130 + i * 18}q20-10 40 0t40 0t40 0t40 0t40 0t40 0`} stroke="#bfe3ff" strokeWidth="4" fill="none" />)}
      <path d="M60 112h50l-8 12H68z" fill="#fff" /><path d="M84 112V80l20 28z" fill={accent} />
    </>,
    tower: <>
      <path d="M0 140 80 60l60 50 50-40 50 70v60H0z" fill="#6c8aa8" />
      {[60, 110, 170].map((x, i) => <g key={x}><rect x={x} y={70 + i * 8} width="22" height="100" fill="#d9c7a3" /><path d={`M${x - 3} ${70 + i * 8}h28l-14-16z`} fill="#8a6f4c" /><rect x={x + 8} y={84 + i * 8} width="6" height="10" fill="#5a4630" /></g>)}
      <path d="M0 165c80-12 160-12 240 0v35H0z" fill="#6fbf73" />
    </>,
    forest: <>
      <path d="M0 140c60-20 160-20 240 0v60H0z" fill="#5fae6a" />
      {[20, 55, 90, 150, 185, 215].map((x, i) => <path key={x} d={`M${x} ${60 + (i % 3) * 12}l22 70h-44z`} fill={i % 2 ? '#2f7a49' : '#3f9a5a'} />)}
      <ellipse cx="120" cy="160" rx="28" ry="8" fill="#9fe3ff" />
    </>,
    cave: <>
      <path d="M0 40h240v160H0z" fill="#d9b48a" />
      {[[30, 70], [80, 60], [130, 80], [180, 65], [60, 120], [110, 130], [170, 120]].map(([x, y]) => <path key={x + '' + y} d={`M${x} ${y + 26}v-12a10 10 0 0 1 20 0v12z`} fill="#5a3b22" />)}
      <path d="M0 170c80-8 160-8 240 0v30H0z" fill="#7fb870" />
    </>,
  }
  return (
    <svg viewBox="0 0 240 200" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <rect width="240" height="200" fill={sky} />
      <g style={{ animation: 'drift 9s ease-in-out infinite alternate' }}><ellipse cx="50" cy="35" rx="22" ry="8" fill="#fff" opacity=".9" /><ellipse cx="66" cy="30" rx="14" ry="8" fill="#fff" opacity=".9" /></g>
      {s[kind]}
    </svg>
  )
}
