// Product illustrations: a pot plus an optional plant, all drawn in SVG.
const LEAF = {
  monstera: (c) => (
    <g fill={c}>
      <path d="M100 120c-30-10-55-40-48-70 25 0 45 25 48 70z" />
      <path d="M100 120c25-20 55-30 70-10-15 20-45 22-70 10z" />
      <path d="M100 120c0-35 10-70 35-80 8 30-10 60-35 80z" />
      <path d="M100 120c-25-5-55 0-62 18 25 10 45 0 62-18z" />
    </g>
  ),
  cactus: (c) => (
    <g fill={c}>
      <rect x="86" y="40" width="28" height="85" rx="14" />
      <path d="M86 90H70a12 12 0 0 1-12-12V62a8 8 0 0 1 16 0v14h12zM114 78h14V56a8 8 0 0 1 16 0v22a14 14 0 0 1-14 14h-16z" />
    </g>
  ),
  fern: (c) => (
    <g stroke={c} strokeWidth="5" strokeLinecap="round" fill="none">
      {[-50, -25, 0, 25, 50].map((a) => (
        <g key={a} transform={`rotate(${a} 100 125)`}>
          <path d="M100 125V45" />
          {[55, 70, 85, 100].map((y) => <path key={y} d={`M100 ${y}l-12-8M100 ${y}l12-8`} />)}
        </g>
      ))}
    </g>
  ),
  trailing: (c) => (
    <g fill={c}>
      {[[70, 130], [60, 150], [55, 172], [130, 132], [142, 152], [148, 174], [100, 105], [85, 112], [115, 112]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="11" ry="8" transform={`rotate(${i * 40} ${x} ${y})`} />
      ))}
    </g>
  ),
  tulip: (c) => (
    <g>
      <path d="M100 125V70" stroke="#5f7a4f" strokeWidth="5" />
      <path d="M100 110c-20-5-28-25-24-35 14 6 22 18 24 35z" fill="#7d9468" />
      <path d="M82 50c0 20 8 28 18 28s18-8 18-28l-9 8-9-12-9 12z" fill={c} />
    </g>
  ),
}

export default function Art({ pot, plant, leaf = '#4f6b45', bg, shape = 'round' }) {
  const pots = {
    round: <path d="M62 125h76l-8 55a10 10 0 0 1-10 8H80a10 10 0 0 1-10-8z" fill={pot} />,
    tall: <path d="M72 115h56l-4 70a8 8 0 0 1-8 7H84a8 8 0 0 1-8-7z" fill={pot} />,
    bowl: <path d="M50 135h100c0 30-22 50-50 50s-50-20-50-50z" fill={pot} />,
    vase: <path d="M86 70h28v14c18 10 28 30 28 55 0 28-18 50-42 50s-42-22-42-50c0-25 10-45 28-55z" fill={pot} />,
    mug: <><path d="M62 100h70v70a14 14 0 0 1-14 14H76a14 14 0 0 1-14-14z" fill={pot} /><path d="M132 115h10a14 14 0 0 1 0 28h-10" fill="none" stroke={pot} strokeWidth="9" /></>,
    bottle: <><rect x="78" y="80" width="44" height="105" rx="12" fill={pot} /><rect x="90" y="58" width="20" height="26" rx="4" fill={pot} /><rect x="86" y="120" width="28" height="34" rx="3" fill="#fff" opacity=".7" /></>,
  }
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true" style={{ background: bg }}>
      <ellipse cx="100" cy="190" rx="60" ry="6" fill="#000" opacity=".08" />
      {plant && <g className="sway" style={{ animationDelay: `${(pot.charCodeAt(2) % 5) * -0.7}s` }}>{LEAF[plant](leaf)}</g>}
      {pots[shape]}
      {shape !== 'bottle' && shape !== 'mug' && <path d={shape === 'bowl' ? 'M50 135h100' : 'M60 125h80'} stroke="#000" strokeOpacity=".12" strokeWidth="6" />}
    </svg>
  )
}
