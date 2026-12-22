import { useEffect, useMemo, useRef, useState } from 'react'
import Art from './Art'
import Reveal from './Reveal'
import { PRODUCTS, CATS, FREE_SHIPPING } from './data'
import { PORTFOLIO_URL } from './config'

const money = (n) => `$${n.toFixed(2)}`
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* ignore */ } }
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches

const Bag = ({ className = 'size-5' }) => <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
const Heart = ({ on, className = 'size-5' }) => <svg viewBox="0 0 24 24" className={className} fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M12 20s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.2 12 20 12 20z" /></svg>

// A little terracotta dot that flies from the button to the cart.
function fly(from, to) {
  if (reduce() || !from || !to) return
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect()
  const dot = document.createElement('div')
  dot.style.cssText = `position:fixed;z-index:60;left:${a.left + a.width / 2 - 9}px;top:${a.top + a.height / 2 - 9}px;width:18px;height:18px;border-radius:50%;background:#c4643f;box-shadow:0 0 0 4px #f7f0e6;pointer-events:none`
  document.body.appendChild(dot)
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2)
  dot.animate([
    { transform: 'translate(0,0) scale(1)' },
    { transform: `translate(${dx * 0.5}px,${dy - 120}px) scale(1.2)`, offset: 0.5 },
    { transform: `translate(${dx}px,${dy}px) scale(.4)`, opacity: 0.6 },
  ], { duration: 700, easing: 'cubic-bezier(.5,0,.5,1)' }).onfinish = () => dot.remove()
}

const PERKS = ['Handmade in small batches', 'Free shipping over $80', 'Care card with every plant', '30-day plant guarantee', 'Plastic-free packaging']

export default function App() {
  const [cat, setCat] = useState('All')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('featured')
  const [cart, setCart] = useState(() => load('clay-cart', {}))
  const [wish, setWish] = useState(() => load('clay-wish', []))
  const [onlyWish, setOnlyWish] = useState(false)
  const [open, setOpen] = useState(false)
  const [view, setView] = useState(null)
  const [qty, setQty] = useState(1)
  const [done, setDone] = useState(false)
  const [flash, setFlash] = useState(null)
  const [bump, setBump] = useState(0)
  const cartBtn = useRef(null)

  useEffect(() => save('clay-cart', cart), [cart])
  useEffect(() => save('clay-wish', wish), [wish])
  useEffect(() => {
    if (!open && !view) return
    const esc = (e) => { if (e.key === 'Escape') { setOpen(false); setView(null) } }
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [open, view])

  const list = useMemo(() => {
    let l = PRODUCTS.filter((p) => (cat === 'All' || p.cat === cat) && (!onlyWish || wish.includes(p.id)) && p.name.toLowerCase().includes(q.toLowerCase()))
    if (sort === 'low') l = [...l].sort((a, b) => a.price - b.price)
    if (sort === 'high') l = [...l].sort((a, b) => b.price - a.price)
    return l
  }, [cat, q, sort, onlyWish, wish])

  const items = Object.entries(cart).map(([id, n]) => ({ ...PRODUCTS.find((p) => p.id === +id), qty: n })).filter((i) => i.name)
  const count = items.reduce((s, i) => s + i.qty, 0)
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0)
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING ? 0 : 6

  const add = (id, n = 1, el) => {
    fly(el, cartBtn.current)
    setTimeout(() => { setCart((c) => ({ ...c, [id]: (c[id] || 0) + n })); setBump((b) => b + 1) }, reduce() ? 0 : 650)
    setFlash(id); setTimeout(() => setFlash(null), 1100); setDone(false)
  }
  const setLine = (id, n) => setCart((c) => { const x = { ...c }; if (n <= 0) delete x[id]; else x[id] = n; return x })
  const toggleWish = (id) => setWish((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]))

  return (
    <>
      <div className="overflow-hidden bg-forest py-2 text-[13px] text-cream" aria-hidden="true">
        <div className="flex w-max animate-[marquee_30s_linear_infinite]">
          {[...PERKS, ...PERKS, ...PERKS, ...PERKS].map((p, i) => <span key={i} className="px-6">✿ {p}</span>)}
        </div>
      </div>
      <header className="sticky top-0 z-30 border-b border-sand bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1200px] items-center gap-3 px-4 py-3 sm:px-8">
          <a href="#" className="font-serif text-[26px] font-semibold tracking-tight">Clay <span className="italic text-clay">&amp;</span> Leaf</a>
          <nav className="ml-6 hidden gap-6 text-[15px] md:flex">
            {CATS.slice(1).map((c) => <button key={c} onClick={() => { setCat(c); document.getElementById('shop').scrollIntoView({ behavior: 'smooth' }) }} className="relative after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-clay after:transition-transform hover:text-clay hover:after:scale-x-100">{c}</button>)}
          </nav>
          <button onClick={() => { setOnlyWish((w) => !w); document.getElementById('shop').scrollIntoView({ behavior: 'smooth' }) }} aria-pressed={onlyWish} aria-label={`Wishlist, ${wish.length} saved`}
            className={`ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[15px] transition-colors ${onlyWish ? 'bg-clay text-white' : 'hover:bg-sand'}`}>
            <Heart on={wish.length > 0} className="size-5" /> {wish.length}
          </button>
          <button ref={cartBtn} onClick={() => setOpen(true)} className="relative inline-flex min-h-11 items-center gap-2 rounded-full bg-bark px-5 text-[15px] font-medium text-cream transition-transform hover:scale-105" aria-label={`Cart, ${count} items`}>
            <Bag /> Cart
            {count > 0 && <span key={bump} className="bump grid size-6 place-items-center rounded-full bg-clay text-[12px] font-semibold">{count}</span>}
          </button>
        </div>
      </header>

      <section className="mx-auto grid max-w-[1200px] items-center gap-8 px-4 pb-10 pt-10 sm:px-8 md:grid-cols-[1.1fr_1fr] md:pt-16">
        <div>
          <p className="animate-[fade-up_.8s_both] text-[14px] font-medium text-clay">Spring collection</p>
          <h1 className="mt-3 font-serif text-[clamp(44px,6.5vw,84px)] leading-[0.98] tracking-tight">
            <span className="block animate-[fade-up_.9s_.1s_both]">Slow living,</span>
            <span className="block animate-[fade-up_.9s_.25s_both] italic text-forest">potted.</span>
          </h1>
          <p className="mt-5 max-w-[42ch] animate-[fade-up_.9s_.4s_both] text-[17px] leading-relaxed text-bark/75">House plants and small-batch ceramics, made by hand and delivered with care instructions you'll actually read.</p>
          <a href="#shop" className="group mt-8 inline-flex min-h-12 animate-[fade-up_.9s_.55s_both] items-center gap-2 rounded-full bg-clay px-7 font-medium text-white transition-colors hover:bg-clay-dark">
            Shop the collection <span className="transition-transform group-hover:translate-x-1">→</span>
          </a>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="row-span-2 animate-[pop-in_1s_.2s_both] overflow-hidden rounded-[28px]"><Art pot="#c4643f" plant="monstera" bg="#d9c3a5" /></div>
          <div className="aspect-square animate-[pop-in_1s_.35s_both] overflow-hidden rounded-[28px]"><Art pot="#f7f0e6" shape="vase" bg="#8a9a78" /></div>
          <div className="aspect-square animate-[pop-in_1s_.5s_both] overflow-hidden rounded-[28px]"><Art pot="#3b2a21" plant="fern" leaf="#5d7f4c" bg="#ecdfcc" /></div>
        </div>
      </section>

      <main id="shop" className="mx-auto max-w-[1200px] scroll-mt-20 px-4 pb-20 sm:px-8">
        <div className="flex flex-wrap items-center gap-3 border-y border-sand py-4">
          <div className="flex flex-wrap gap-2">
            {CATS.map((c) => (
              <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c}
                className={`min-h-10 rounded-full border px-4 text-[14px] font-medium transition-all duration-300 ${cat === c ? 'scale-105 border-bark bg-bark text-cream' : 'border-sand bg-white/60 hover:border-bark'}`}>{c}</button>
            ))}
          </div>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search products"
            className="ml-auto min-h-10 w-full rounded-full border border-sand bg-white px-4 text-[16px] outline-none transition-shadow focus:border-clay focus:shadow-[0_0_0_4px_rgba(196,100,63,.15)] sm:w-56" />
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort" className="min-h-10 rounded-full border border-sand bg-white px-4 text-[15px]">
            <option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
          </select>
        </div>
        <p className="mt-4 text-[14px] text-bark/60">{list.length} products{onlyWish && ' in your wishlist'}{onlyWish && <button onClick={() => setOnlyWish(false)} className="ml-2 underline">show all</button>}</p>

        <div key={cat + sort + onlyWish} className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p, i) => (
            <Reveal as="article" key={p.id} delay={(i % 4) * 80} className="group">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[24px]">
                <button onClick={() => { setView(p); setQty(1) }} className="block h-full w-full transition-transform duration-700 ease-out group-hover:scale-105" aria-label={`Quick view ${p.name}`}><Art {...p.art} /></button>
                {p.tag && <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-cream px-3 py-1 text-[12px] font-semibold">{p.tag}</span>}
                <button onClick={() => toggleWish(p.id)} aria-pressed={wish.includes(p.id)} aria-label={`Save ${p.name}`}
                  className={`absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-cream/90 transition-colors ${wish.includes(p.id) ? 'text-clay' : 'text-bark/60 hover:text-clay'}`}>
                  <span key={wish.includes(p.id) ? 'on' : 'off'} className={wish.includes(p.id) ? 'heart-pop' : ''}><Heart on={wish.includes(p.id)} /></span>
                </button>
                <button onClick={(e) => add(p.id, 1, e.currentTarget)} className={`absolute inset-x-3 bottom-3 min-h-11 rounded-full text-[14px] font-medium transition-all duration-300 md:translate-y-3 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus:translate-y-0 md:focus:opacity-100 ${flash === p.id ? 'bg-forest text-white' : 'bg-bark text-cream'}`}>
                  {flash === p.id ? 'Added ✓' : 'Add to cart'}
                </button>
              </div>
              <div className="mt-3 flex items-start justify-between gap-3">
                <div><h2 className="text-[15px] font-medium leading-snug">{p.name}</h2><p className="text-[13px] text-bark/55">{p.cat}</p></div>
                <p className="font-serif text-[18px]">${p.price}</p>
              </div>
            </Reveal>
          ))}
          {!list.length && <p className="col-span-full py-16 text-center text-bark/60">{onlyWish ? 'Your wishlist is empty. Tap a heart to save something.' : `Nothing matches "${q}". Try another word.`}</p>}
        </div>
      </main>

      <section className="bg-sand/60 px-4 py-16 sm:px-8">
        <div className="mx-auto grid max-w-[1200px] gap-6 md:grid-cols-3">
          {[['Made by hand', 'Every pot is thrown and glazed in small batches, so no two are quite the same.'], ['Grown with care', 'Plants are raised in a local greenhouse and checked before they travel.'], ['Here to help', 'Each order comes with a care card, and plant questions get answered within a day.']].map(([t, d], i) => (
            <Reveal key={t} delay={i * 120} className="rounded-[24px] bg-cream p-6">
              <p className="font-serif text-[40px] leading-none text-clay">0{i + 1}</p>
              <h3 className="mt-3 font-serif text-[22px]">{t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-bark/70">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <footer className="bg-forest px-4 py-10 text-center text-[14px] text-cream/75"><p>Clay &amp; Leaf is a demo shop built with React and Tailwind CSS by Nutsa Razmadze. Nothing is for sale.</p><a href={PORTFOLIO_URL} className="mt-4 inline-flex min-h-10 items-center rounded-full border border-cream/30 px-4 text-cream transition-colors hover:bg-cream hover:text-forest">← Back to the portfolio</a></footer>
      <a href={PORTFOLIO_URL} className="fixed bottom-4 left-4 z-20 hidden sm:inline-flex min-h-10 items-center gap-2 rounded-full bg-bark/90 px-4 text-[13px] font-medium text-cream shadow-lg backdrop-blur transition-transform hover:-translate-y-0.5">← Built by Nutsa · Portfolio</a>

      {/* quick view */}
      {view && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-bark/50 p-4 backdrop-blur-sm" onClick={() => setView(null)}>
          <div role="dialog" aria-modal="true" aria-label={view.name} onClick={(e) => e.stopPropagation()} className="grid w-full max-w-[820px] animate-[pop-in_.35s_both] overflow-hidden rounded-[28px] bg-cream md:grid-cols-2">
            <div className="aspect-square md:aspect-auto"><Art {...view.art} /></div>
            <div className="flex flex-col p-6 sm:p-8">
              <div className="flex items-start justify-between gap-3">
                <p className="text-[13px] font-medium text-clay">{view.cat}{view.tag && ` · ${view.tag}`}</p>
                <button onClick={() => setView(null)} className="-mr-2 -mt-2 grid size-11 place-items-center rounded-full hover:bg-sand" aria-label="Close">✕</button>
              </div>
              <h2 className="font-serif text-[34px] leading-tight">{view.name}</h2>
              <p className="mt-1 font-serif text-[24px] text-clay">${view.price}</p>
              <p className="mt-4 text-[16px] leading-relaxed text-bark/75">{view.desc}</p>
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
                <div className="flex items-center rounded-full border border-sand bg-white">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} className="grid size-11 place-items-center" aria-label="Decrease">−</button>
                  <span className="w-8 text-center tabular-nums">{qty}</span>
                  <button onClick={() => setQty(qty + 1)} className="grid size-11 place-items-center" aria-label="Increase">+</button>
                </div>
                <button onClick={(e) => { add(view.id, qty, e.currentTarget); setTimeout(() => setView(null), 250) }} className="min-h-12 flex-1 rounded-full bg-clay px-6 font-medium text-white hover:bg-clay-dark">Add · ${view.price * qty}</button>
                <button onClick={() => toggleWish(view.id)} aria-pressed={wish.includes(view.id)} aria-label="Save to wishlist" className={`grid size-12 place-items-center rounded-full border border-sand ${wish.includes(view.id) ? 'text-clay' : ''}`}><Heart on={wish.includes(view.id)} /></button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* cart drawer */}
      <div className={`fixed inset-0 z-40 bg-bark/40 transition-opacity duration-300 ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`} onClick={() => setOpen(false)} />
      <aside aria-label="Cart" aria-hidden={!open} className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-[420px] flex-col bg-cream shadow-2xl transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${open ? '' : 'invisible translate-x-full'}`}>
        <div className="flex items-center justify-between border-b border-sand px-5 py-4">
          <h2 className="font-serif text-[24px]">Your cart</h2>
          <button onClick={() => setOpen(false)} className="grid size-11 place-items-center rounded-full hover:bg-sand" aria-label="Close cart">✕</button>
        </div>
        {done ? (
          <div className="grid flex-1 place-items-center p-8 text-center">
            <div className="animate-[pop-in_.5s_both]"><p className="font-serif text-[30px]">Thank you!</p><p className="mt-2 text-bark/70">This is a demo, so no order was placed and nothing was charged.</p></div>
          </div>
        ) : items.length === 0 ? (
          <div className="grid flex-1 place-items-center p-8 text-center text-bark/60">Your cart is empty.</div>
        ) : (
          <>
            <div className="px-5 pt-4">
              <p className="text-[13px]">{subtotal >= FREE_SHIPPING ? 'You get free shipping.' : `Add ${money(FREE_SHIPPING - subtotal)} more for free shipping.`}</p>
              <div className="mt-2 h-2 rounded-full bg-sand"><div className="h-full rounded-full bg-sage transition-all duration-700" style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING) * 100)}%` }} /></div>
            </div>
            <ul className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {items.map((i, k) => (
                <li key={i.id} className="flex gap-4" style={open ? { animation: `slide-in .45s ${k * 70}ms both` } : undefined}>
                  <div className="size-20 shrink-0 overflow-hidden rounded-2xl"><Art {...i.art} /></div>
                  <div className="flex-1">
                    <div className="flex justify-between gap-2"><p className="font-medium leading-snug">{i.name}</p><p className="font-serif">{money(i.price * i.qty)}</p></div>
                    <div className="mt-2 flex items-center gap-1">
                      <button onClick={() => setLine(i.id, i.qty - 1)} className="grid size-9 place-items-center rounded-full border border-sand" aria-label="Decrease">−</button>
                      <span className="w-8 text-center tabular-nums">{i.qty}</span>
                      <button onClick={() => setLine(i.id, i.qty + 1)} className="grid size-9 place-items-center rounded-full border border-sand" aria-label="Increase">+</button>
                      <button onClick={() => setLine(i.id, 0)} className="ml-auto text-[13px] text-bark/55 underline">Remove</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-1.5 border-t border-sand px-5 py-5 text-[15px]">
              <p className="flex justify-between"><span>Subtotal</span><span>{money(subtotal)}</span></p>
              <p className="flex justify-between"><span>Shipping</span><span>{shipping ? money(shipping) : 'Free'}</span></p>
              <p className="flex justify-between pt-2 font-serif text-[22px]"><span>Total</span><span>{money(subtotal + shipping)}</span></p>
              <button onClick={() => { setDone(true); setCart({}) }} className="mt-3 min-h-12 w-full rounded-full bg-clay font-medium text-white transition-colors hover:bg-clay-dark">Checkout (demo)</button>
            </div>
          </>
        )}
      </aside>
    </>
  )
}
