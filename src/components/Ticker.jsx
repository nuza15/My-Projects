import { Star } from './Icons'

function Band({ words, className, rev }) {
  const row = [...words, ...words, ...words, ...words]
  return (
    <div className={`flex overflow-hidden border-y-[3px] border-navy py-3 ${className}`}>
      <div className={`flex w-max shrink-0 items-center ${rev ? 'animate-marquee-rev' : 'animate-marquee'}`}>
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-6 pr-6 font-display text-[22px] font-black sm:text-[30px]">
            {w}<Star className="size-5" />
          </span>
        ))}
      </div>
    </div>
  )
}

export default function Ticker() {
  return (
    <div aria-hidden="true" className="relative z-10 my-6 py-8">
      <Band words={['REACT DEVELOPER', 'TAILWIND CSS', 'TBILISI GE', 'ALWAYS LEARNING']} className="-rotate-2 bg-lime text-navy" />
      <Band rev words={['BRIGHT IDEAS', 'CLEAN CODE', 'HIRE NUTSA', '10/10 VIBES']} className="-mt-4 rotate-2 bg-pink text-white" />
    </div>
  )
}
