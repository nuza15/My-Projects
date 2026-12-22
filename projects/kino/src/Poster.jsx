// Generated film posters (viewBox 0 0 200 300). No images needed.
const SCENES = {
  city: ({ a, b, c }) => (
    <>
      <circle cx="100" cy="120" r="56" fill={a} opacity=".9" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={i * 26 - 4} y={150 - ((i * 37) % 70)} width="22" height="200" fill={b} />)}
      {Array.from({ length: 40 }, (_, i) => <rect key={'w' + i} x={(i * 26) % 200 + 4} y={170 + ((i * 13) % 90)} width="4" height="5" fill={i % 3 ? c : a} opacity=".8" />)}
      <rect y="250" width="200" height="50" fill={c} opacity=".18" />
      {[0, 1, 2].map((i) => <path key={i} d={`M0 ${262 + i * 10} Q50 ${256 + i * 10} 100 ${262 + i * 10} T200 ${262 + i * 10}`} fill="none" stroke={c} strokeOpacity=".5" />)}
    </>
  ),
  sun: ({ a, b, c }) => (
    <>
      <circle cx="100" cy="150" r="70" fill={a} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M0 ${190 + i * 22} Q100 ${160 + i * 22} 200 ${190 + i * 22} V300 H0z`} fill={c} opacity={0.5 + i * 0.15} />)}
      {[40, 70, 130, 160].map((x, i) => <g key={x}><rect x={x - 2} y={180 + (i % 2) * 8} width="4" height="22" fill={b} /><circle cx={x} cy={176 + (i % 2) * 8} r="12" fill={b} /></g>)}
    </>
  ),
  tiger: ({ a, b, c }) => (
    <>
      <path d="M40 210 L70 110 L100 140 L130 110 L160 210 L100 250z" fill={a} stroke={c} strokeWidth="3" strokeLinejoin="round" />
      <path d="M70 110 L84 150 L100 140 L116 150 L130 110" fill="none" stroke={c} strokeWidth="2" />
      {[[78, 170], [122, 170]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="9" fill={b} stroke={c} strokeWidth="2" /><circle cx={x} cy={y} r="4" fill={c} /></g>)}
      <path d="M92 200 L100 210 L108 200z" fill={c} />
      {[[60, 190, 75, 182], [140, 190, 125, 182], [100, 150, 100, 165], [55, 165, 68, 160], [145, 165, 132, 160]].map(([x1, y1, x2, y2], i) => <path key={i} d={`M${x1} ${y1} L${x2} ${y2}`} stroke={c} strokeWidth="4" strokeLinecap="round" />)}
      {Array.from({ length: 12 }, (_, i) => <path key={'f' + i} d={`M${(i * 37) % 200} ${(i * 53) % 100} l8 8`} stroke={b} strokeWidth="2" opacity=".6" />)}
    </>
  ),
  train: ({ a, b, c }) => (
    <>
      <circle cx="150" cy="60" r="20" fill={b} opacity=".85" />
      {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 47) % 200} cy={(i * 29) % 140} r=".9" fill="#fff" opacity=".7" />)}
      <path d="M0 230 L200 180 V300 H0z" fill="#0d1322" />
      <g transform="rotate(-14 100 200)">
        <rect x="-10" y="180" width="230" height="40" rx="6" fill={a} stroke={b} strokeWidth="2" />
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 24} y="188" width="16" height="14" rx="2" fill={b} opacity={i % 3 ? 0.95 : 0.4} />)}
        <rect x="-10" y="212" width="230" height="4" fill={c} />
      </g>
    </>
  ),
  mic: ({ a, b, c }) => (
    <>
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M100 150 L${100 + Math.cos((i / 12) * Math.PI * 2) * 200} ${150 + Math.sin((i / 12) * Math.PI * 2) * 200}`} stroke={i % 2 ? a : b} strokeWidth="26" opacity=".55" />)}
      <rect x="82" y="80" width="36" height="70" rx="18" fill="#e8e8f0" stroke={c} strokeWidth="3" />
      {[95, 105, 115, 125].map((y) => <path key={y} d={`M84 ${y} H116`} stroke={c} strokeOpacity=".35" />)}
      <path d="M70 130 a30 30 0 0 0 60 0 M100 160 V215 M80 215 H120" fill="none" stroke={c} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  wave: ({ a, b, c }) => (
    <>
      <circle cx="140" cy="80" r="26" fill={c} opacity=".9" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M0 ${150 + i * 28} C40 ${125 + i * 28} 70 ${180 + i * 28} 110 ${150 + i * 28} S170 ${120 + i * 28} 200 ${150 + i * 28} V300 H0z`} fill={i % 2 ? a : b} opacity={0.75 + i * 0.05} />)}
      <path d="M60 140 l16 -40 l16 40z" fill={c} />
      <path d="M56 142 h44 l-8 10 h-28z" fill="#5b3a22" />
    </>
  ),
}

export default function Poster({ f, className = '', title = true }) {
  const S = SCENES[f.art.kind]
  return (
    <svg viewBox="0 0 200 300" className={className} role="img" aria-label={`Poster for ${f.title}`}>
      <defs>
        <linearGradient id={`bg-${f.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={f.art.b} /><stop offset="1" stopColor="#0c0308" /></linearGradient>
        <linearGradient id={`fade-${f.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stopColor="#0c0308" stopOpacity="0" /><stop offset="1" stopColor="#0c0308" stopOpacity=".9" /></linearGradient>
      </defs>
      <rect width="200" height="300" fill={`url(#bg-${f.id})`} />
      <S {...f.art} />
      <rect width="200" height="300" fill={`url(#fade-${f.id})`} />
      {title && (
        <>
          <text x="100" y="268" textAnchor="middle" fontFamily="Limelight" fontSize={f.title.length > 16 ? 15 : 20} fill="#f6ead8">{f.title.toUpperCase()}</text>
          <text x="100" y="286" textAnchor="middle" fontFamily="DM Sans" fontSize="7" letterSpacing="2" fill="#e8b04a">IN CINEMAS NOW</text>
        </>
      )}
    </svg>
  )
}
