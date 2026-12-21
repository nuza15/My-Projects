// Hand-drawn style dish illustrations (viewBox 0 0 200 200). Ink outlines, flat fills.
const ink = '#1d1a16'
const O = { stroke: ink, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' }

const plate = (r = 78) => (
  <>
    <ellipse cx="100" cy="108" rx={r + 4} ry={r + 4} fill="#1d1a16" opacity=".12" />
    <circle cx="100" cy="100" r={r} fill="#fffdf7" {...O} />
    <circle cx="100" cy="100" r={r - 14} fill="none" stroke={ink} strokeWidth="1.5" opacity=".25" />
  </>
)

const dots = (n, cx, cy, rad, fill, r = 4, seed = 1) =>
  Array.from({ length: n }, (_, i) => {
    const a = i * 2.4 + seed, d = rad * Math.sqrt((i + 0.5) / n)
    return <circle key={i} cx={cx + Math.cos(a) * d} cy={cy + Math.sin(a) * d} r={r} fill={fill} />
  })

const KINDS = {
  boat: ({ a, b, c }) => (
    <>
      {plate()}
      <g transform="rotate(-24 100 100)">
        <path d="M18 100c24-40 140-40 164 0-24 40-140 40-164 0z" fill={a} {...O} />
        <path d="M14 100c-4-6 0-12 8-10M186 100c4-6 0-12-8-10" fill="none" {...O} />
        <path d="M44 100c18-24 94-24 112 0-18 24-94 24-112 0z" fill={b} {...O} />
        {[[66, 94], [76, 108], [128, 92], [136, 106], [118, 112]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3 + (i % 2)} fill="#d99a3a" opacity=".7" />)}
        {[[40, 92], [60, 84], [150, 86], [160, 104], [56, 116], [140, 118]].map(([x, y], i) => <path key={'c' + i} d={`M${x - 4} ${y}q4-4 8 0`} fill="none" stroke="#b06f24" strokeWidth="2" strokeLinecap="round" />)}
        <path d="M86 100c0-10 28-10 28 0s-28 10-28 0z" fill="#fff" stroke={ink} strokeWidth="2.5" />
        <circle cx="102" cy="99" r="7.5" fill={c} {...O} />
        <rect x="112" y="80" width="13" height="10" rx="2" fill="#fff6c9" {...O} transform="rotate(14 118 85)" />
      </g>
    </>
  ),
  pot: ({ a, b, c }) => (
    <>
      <ellipse cx="100" cy="170" rx="62" ry="8" fill={ink} opacity=".12" />
      <path d="M40 80h120l-10 70a20 20 0 0 1-20 17H70a20 20 0 0 1-20-17z" fill={a} {...O} />
      <ellipse cx="100" cy="80" rx="62" ry="16" fill={b} {...O} />
      {dots(14, 100, 80, 44, '#5a1d16', 5, 2).map((d, i) => <ellipse key={i} cx={d.props.cx} cy={80 + (d.props.cy - 80) * 0.3} rx="6" ry="3.5" fill="#6b241b" />)}
      {[70, 100, 128].map((x, i) => <path key={i} d={`M${x} 76c4-8 10-8 12 0-6 2-9 2-12 0z`} fill={c} />)}
      <path d="M46 104h108" stroke={ink} strokeWidth="2" opacity=".3" />
    </>
  ),
  rolls: ({ a, b, c }) => (
    <>
      {plate()}
      {[[70, 82], [118, 78], [94, 122], [136, 120], [60, 124]].map(([x, y], i) => (
        <g key={i} transform={`rotate(${i * 30 - 30} ${x} ${y})`}>
          <rect x={x - 24} y={y - 12} width="48" height="24" rx="12" fill={a} {...O} />
          <path d={`M${x - 10} ${y - 12}v24M${x + 4} ${y - 12}v24`} stroke={b} strokeWidth="5" />
        </g>
      ))}
      {dots(10, 100, 100, 55, c, 3.5, 4)}
    </>
  ),
  pan: ({ a, b, c }) => (
    <>
      <rect x="150" y="92" width="48" height="16" rx="8" fill="#3a332c" {...O} />
      <circle cx="96" cy="100" r="78" fill="#3a332c" {...O} />
      <circle cx="96" cy="100" r="64" fill={a} {...O} />
      {[[72, 78], [122, 84], [80, 126], [118, 124]].map(([x, y], i) => (
        <g key={i}><path d={`M${x - 16} ${y}c0-14 30-16 32 0 2 14-30 16-32 0z`} fill={b} {...O} /><circle cx={x + 1} cy={y} r="7" fill={c} {...O} /></g>
      ))}
      {dots(12, 96, 100, 58, '#fff', 3, 3)}
      {dots(8, 96, 100, 50, '#3f7d3a', 2.5, 8)}
    </>
  ),
  pasta: ({ a, b, c }) => (
    <>
      {plate()}
      {[52, 42, 32, 22, 12].map((r, i) => <path key={i} d={`M${100 - r} 100a${r} ${r} 0 1 1 ${r * 1.6} ${r * 0.6}`} fill="none" stroke={a} strokeWidth="9" strokeLinecap="round" />)}
      {[52, 42, 32, 22, 12].map((r, i) => <path key={'o' + i} d={`M${100 - r} 100a${r} ${r} 0 1 1 ${r * 1.6} ${r * 0.6}`} fill="none" stroke={ink} strokeWidth="1.2" opacity=".35" />)}
      {[[72, 70], [128, 120], [86, 134]].map(([x, y], i) => <path key={i} d={`M${x} ${y}c6-12 18-12 20 0-8 6-14 6-20 0z`} fill={c} {...O} strokeWidth="2" />)}
      {dots(14, 100, 100, 50, b, 2.5, 5)}
    </>
  ),
  bowl: ({ a, b, c }) => (
    <>
      <ellipse cx="100" cy="110" rx="84" ry="84" fill={ink} opacity=".12" />
      <circle cx="100" cy="100" r="80" fill="#2f6b4f" {...O} />
      <circle cx="100" cy="100" r="66" fill={a} {...O} />
      <path d="M58 92c20-14 64-14 84 0" fill="none" stroke={b} strokeWidth="6" strokeLinecap="round" opacity=".8" />
      {dots(18, 100, 100, 54, b, 6, 1)}
      {dots(9, 100, 100, 48, c, 5, 6)}
    </>
  ),
  stack: ({ a, b, c }) => (
    <>
      <ellipse cx="100" cy="166" rx="80" ry="12" fill={ink} opacity=".12" />
      <ellipse cx="100" cy="160" rx="78" ry="12" fill="#fffdf7" {...O} />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}><rect x="32" y={132 - i * 18} width="136" height="22" rx="11" fill={a} {...O} /><path d={`M40 ${138 - i * 18}h120`} stroke={b} strokeWidth="4" strokeLinecap="round" /></g>
      ))}
      <path d="M38 62c0-10 124-10 124 0 0 8-10 10-14 22-2 8-10 8-12 0-4-10-20-8-26 2-4 8-12 8-14-2-2-8-18-10-26-2-6 6-12 4-14-4-2-8-18-6-18-16z" fill={c} {...O} />
      {[[78, 48], [104, 44], [126, 50]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="12" ry="7" fill="#fff6c9" {...O} />)}
    </>
  ),
  dish: ({ a, b, c }) => (
    <>
      <rect x="20" y="46" width="160" height="116" rx="22" fill={ink} opacity=".12" transform="translate(4 8)" />
      <rect x="20" y="46" width="160" height="116" rx="22" fill="#f1e4cf" {...O} />
      <rect x="32" y="58" width="136" height="92" rx="14" fill={a} {...O} />
      {dots(34, 100, 104, 62, b, 7, 2).map((d, i) => <circle key={i} cx={Math.max(42, Math.min(158, d.props.cx))} cy={Math.max(66, Math.min(142, d.props.cy))} r={6 + (i % 3)} fill={b} stroke={ink} strokeWidth="1.5" />)}
      {[[60, 80], [132, 126], [146, 74]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="7" fill={c} {...O} />)}
    </>
  ),
  plate: ({ a, b, c }) => (
    <>
      {plate()}
      {Array.from({ length: 8 }, (_, i) => {
        const ang = (i / 8) * 360
        return <path key={i} d="M100 100 L100 46 A54 54 0 0 1 132 56 Z" fill={i % 2 ? a : b} {...O} strokeWidth="2.5" transform={`rotate(${ang} 100 100) translate(0 -2)`} />
      })}
      <circle cx="100" cy="100" r="16" fill="#fffdf7" {...O} />
      {[[70, 70], [130, 130], [134, 70], [66, 128]].map(([x, y], i) => <path key={i} d={`M${x} ${y}c5-10 16-10 18 0-7 5-12 5-18 0z`} fill={c} {...O} strokeWidth="2" />)}
    </>
  ),
}

export default function Dish({ art, className = '', steam = true }) {
  const K = KINDS[art.kind]
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <g className="dish-body"><K {...art} /></g>
      {steam && (
        <g className="steam" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" opacity=".35">
          <path d="M80 30c-8-8 8-14 0-24" /><path d="M100 26c-8-8 8-14 0-24" style={{ animationDelay: '.6s' }} /><path d="M120 30c-8-8 8-14 0-24" style={{ animationDelay: '1.2s' }} />
        </g>
      )}
    </svg>
  )
}
