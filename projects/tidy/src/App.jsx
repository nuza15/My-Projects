import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { PORTFOLIO_URL } from './config'

// Animate card moves with the View Transitions API where the browser has it.
const animate = (fn) => {
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(() => flushSync(fn))
  else fn()
}
const PRI = [
  { name: 'Low', cls: 'text-sub', dot: 'bg-[#c3c7d3]' },
  { name: 'Medium', cls: 'text-amber-600', dot: 'bg-amber-400' },
  { name: 'High', cls: 'text-red-600', dot: 'bg-red-500' },
]

const COLS = [
  { id: 'todo', name: 'To do' },
  { id: 'doing', name: 'Doing' },
  { id: 'done', name: 'Done' },
]
const TAGS = { Design: 'bg-pink-100 text-pink-700', Code: 'bg-blue-100 text-blue-700', Bug: 'bg-red-100 text-red-700', Research: 'bg-amber-100 text-amber-800', Launch: 'bg-emerald-100 text-emerald-700' }
const START = [
  { id: 1, col: 'todo', title: 'Write onboarding copy', tag: 'Design', pri: 1 },
  { id: 2, col: 'todo', title: 'Fix date picker on Safari', tag: 'Bug', pri: 2 },
  { id: 3, col: 'todo', title: 'Compare three chart libraries', tag: 'Research' },
  { id: 4, col: 'doing', title: 'Build settings page in React', tag: 'Code', pri: 2 },
  { id: 5, col: 'doing', title: 'Dark mode colour tokens', tag: 'Design' },
  { id: 6, col: 'done', title: 'Set up Vite and Tailwind', tag: 'Code' },
  { id: 7, col: 'done', title: 'Plan the beta launch', tag: 'Launch' },
]
const load = () => { try { return JSON.parse(localStorage.getItem('tidy-cards')) || START } catch { return START } }

function Card({ c, onMove, onDelete, onEdit, onPri, dragging, setDragging, fresh }) {
  const [edit, setEdit] = useState(false)
  const [text, setText] = useState(c.title)
  const i = COLS.findIndex((x) => x.id === c.col)
  const commit = () => { setEdit(false); if (text.trim()) onEdit(text.trim()); else setText(c.title) }
  return (
    <li style={{ viewTransitionName: `card-${c.id}`, animation: fresh ? 'pop .35s both' : undefined }} draggable={!edit} onDragStart={(e) => { e.dataTransfer.setData('text/plain', String(c.id)); setDragging(c.id) }} onDragEnd={() => setDragging(null)}
      className={`group rounded-xl border border-line bg-white p-3 shadow-[0_1px_2px_rgba(18,20,28,.06)] transition ${dragging === c.id ? 'rotate-2 opacity-40' : 'hover:border-volt/40 hover:shadow-md'} ${edit ? '' : 'cursor-grab active:cursor-grabbing'}`}>
      <div className="flex items-center gap-2">
        <span className={`rounded-md px-2 py-0.5 text-[12px] font-medium ${TAGS[c.tag]}`}>{c.tag}</span>
        <button onClick={onPri} title="Change priority" className={`inline-flex min-h-7 items-center gap-1 rounded-md px-1.5 text-[12px] font-medium hover:bg-wash ${PRI[c.pri || 0].cls}`}>
          <span className={`size-2 rounded-full ${PRI[c.pri || 0].dot}`} />{PRI[c.pri || 0].name}
        </button>
        {c.col === 'done' && <svg viewBox="0 0 24 24" className="size-5 text-emerald-500" aria-label="Done"><circle cx="12" cy="12" r="10" fill="currentColor" opacity=".15" /><path d="m7 12.5 3.2 3.2L17 9" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="24" style={{ animation: 'draw .5s .15s both' }} /></svg>}
        <span className="ml-auto flex gap-0.5 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
          <button onClick={() => onMove(-1)} disabled={i === 0} className="grid size-8 place-items-center rounded-md text-sub hover:bg-wash disabled:opacity-25" aria-label={`Move ${c.title} left`}>←</button>
          <button onClick={() => onMove(1)} disabled={i === COLS.length - 1} className="grid size-8 place-items-center rounded-md text-sub hover:bg-wash disabled:opacity-25" aria-label={`Move ${c.title} right`}>→</button>
          <button onClick={() => setEdit(true)} className="grid size-8 place-items-center rounded-md text-sub hover:bg-wash" aria-label={`Edit ${c.title}`}>✎</button>
          <button onClick={onDelete} className="grid size-8 place-items-center rounded-md text-sub hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${c.title}`}>✕</button>
        </span>
      </div>
      {edit ? (
        <input autoFocus value={text} onChange={(e) => setText(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') { setText(c.title); setEdit(false) } }}
          aria-label="Task title" className="mt-2 w-full rounded-md border border-volt px-2 py-1.5 text-[16px] outline-none" />
      ) : (
        <p onDoubleClick={() => setEdit(true)} className={`mt-2 text-[15px] font-medium leading-snug ${c.col === 'done' ? 'text-sub line-through' : ''}`}>{c.title}</p>
      )}
    </li>
  )
}

export default function App() {
  const [cards, setCards] = useState(load)
  const [q, setQ] = useState('')
  const [tag, setTag] = useState('All')
  const [dragging, setDragging] = useState(null)
  const [over, setOver] = useState(null)
  const [drafts, setDrafts] = useState({})
  const [undo, setUndo] = useState(null)
  const [fresh, setFresh] = useState(null)
  const [byPri, setByPri] = useState(false)
  const search = useRef(null)
  useEffect(() => {
    const k = (e) => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); search.current?.focus() } }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [])
  const timer = useRef(null)

  useEffect(() => { try { localStorage.setItem('tidy-cards', JSON.stringify(cards)) } catch { /* ignore */ } }, [cards])

  const update = (id, f) => setCards((cs) => cs.map((c) => (c.id === id ? { ...c, ...f(c) } : c)))
  const move = (id, dir) => animate(() => update(id, (c) => ({ col: COLS[COLS.findIndex((x) => x.id === c.col) + dir].id })))
  const del = (c) => {
    animate(() => setCards((cs) => cs.filter((x) => x.id !== c.id)))
    setUndo({ card: c, index: cards.indexOf(c) })
    clearTimeout(timer.current); timer.current = setTimeout(() => setUndo(null), 5000)
  }
  const restore = () => { setCards((cs) => { const a = [...cs]; a.splice(undo.index, 0, undo.card); return a }); setUndo(null) }
  const add = (col, e) => {
    e.preventDefault()
    const d = drafts[col] || { title: '', tag: 'Code' }
    if (!d.title.trim()) return
    const id = Date.now()
    setCards((cs) => [...cs, { id, col, title: d.title.trim(), tag: d.tag, pri: 0 }])
    setFresh(id)
    setDrafts({ ...drafts, [col]: { ...d, title: '' } })
  }
  const drop = (col, e) => {
    e.preventDefault(); setOver(null)
    const id = +e.dataTransfer.getData('text/plain')
    if (id) animate(() => update(id, () => ({ col })))
  }

  const shown = cards.filter((c) => (tag === 'All' || c.tag === tag) && c.title.toLowerCase().includes(q.toLowerCase()))
  const done = cards.filter((c) => c.col === 'done').length

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-6 sm:px-8">
      <header className="flex flex-wrap items-center gap-4">
        <p className="flex items-center gap-2 text-[22px] font-bold"><span className="grid size-8 place-items-center rounded-lg bg-volt text-[16px] text-white">✓</span> Tidy</p>
        <div className="ml-auto flex w-full items-center gap-3 sm:w-auto">
          <div className="flex-1 sm:w-56">
            <p className="flex justify-between text-[13px] text-sub"><span>Sprint progress</span><span>{done}/{cards.length}</span></p>
            <div className="mt-1 h-2 rounded-full bg-line"><div className="h-full rounded-full transition-all duration-700" style={{ width: `${cards.length ? (done / cards.length) * 100 : 0}%`, background: 'linear-gradient(90deg,#2f5bff 0%,#7c9bff 25%,#2f5bff 50%) 0 0/200% 100%', animation: 'shimmer 2.4s linear infinite' }} /></div>
          </div>
        </div>
      </header>

      <h1 className="mt-8 text-[clamp(30px,4vw,44px)] font-bold tracking-tight" style={{ animation: 'rise .6s both' }}>Product sprint</h1>
      {cards.length > 0 && done === cards.length && <p className="mt-3 w-fit rounded-lg bg-emerald-50 px-3 py-2 text-[14px] font-medium text-emerald-700" style={{ animation: 'pop .4s both' }}>Every task is done. Nice sprint!</p>}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <input ref={search} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tasks  ( / )" aria-label="Search tasks" className="min-h-10 w-full rounded-lg border border-line bg-white px-3 text-[16px] outline-none focus:border-volt sm:w-60" />
        {['All', ...Object.keys(TAGS)].map((t) => (
          <button key={t} onClick={() => setTag(t)} aria-pressed={tag === t} className={`min-h-10 rounded-lg border px-3 text-[14px] font-medium ${tag === t ? 'border-volt bg-volt text-white' : 'border-line bg-white hover:border-volt'}`}>{t}</button>
        ))}
        <button onClick={() => animate(() => setByPri((v) => !v))} aria-pressed={byPri} className={`min-h-10 rounded-lg border px-3 text-[14px] font-medium ${byPri ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-volt'}`}>Sort by priority</button>
        <button onClick={() => animate(() => setCards(START))} className="ml-auto min-h-10 rounded-lg px-3 text-[14px] text-sub underline">Reset board</button>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {COLS.map((col, ci) => {
          const list = shown.filter((c) => c.col === col.id).sort((a, b) => (byPri ? (b.pri || 0) - (a.pri || 0) : 0))
          const d = drafts[col.id] || { title: '', tag: 'Code' }
          return (
            <section key={col.id} onDragOver={(e) => { e.preventDefault(); setOver(col.id) }} onDragLeave={() => setOver(null)} onDrop={(e) => drop(col.id, e)}
              style={{ animation: `rise .6s ${ci * 100}ms both` }} className={`flex flex-col rounded-2xl border-2 p-3 transition-colors ${over === col.id ? 'border-dashed border-volt bg-blue-50' : 'border-transparent bg-[#eceef3]'}`}>
              <h2 className="flex items-center gap-2 px-1 pb-3 text-[15px] font-semibold">
                <span className={`size-2.5 rounded-full ${col.id === 'todo' ? 'bg-sub' : col.id === 'doing' ? 'bg-volt' : 'bg-emerald-500'}`} />
                {col.name}<span className="rounded-md bg-white px-2 text-[13px] text-sub">{list.length}</span>
              </h2>
              <ul className="flex min-h-16 flex-col gap-2">
                {list.map((c) => (
                  <Card key={c.id} c={c} dragging={dragging} setDragging={setDragging}
                    fresh={fresh === c.id} onPri={() => update(c.id, (x) => ({ pri: ((x.pri || 0) + 1) % 3 }))} onMove={(dir) => move(c.id, dir)} onDelete={() => del(c)} onEdit={(title) => update(c.id, () => ({ title }))} />
                ))}
                {!list.length && <li className="rounded-xl border-2 border-dashed border-line p-4 text-center text-[14px] text-sub">Drop tasks here</li>}
              </ul>
              <form onSubmit={(e) => add(col.id, e)} className="mt-3 flex gap-1.5">
                <input id={`new-${col.id}`} value={d.title} onChange={(e) => setDrafts({ ...drafts, [col.id]: { ...d, title: e.target.value } })} placeholder="Add a task" aria-label={`New task in ${col.name}`}
                  className="min-h-10 min-w-0 flex-1 rounded-lg border border-line bg-white px-3 text-[16px] outline-none focus:border-volt" />
                <select value={d.tag} onChange={(e) => setDrafts({ ...drafts, [col.id]: { ...d, tag: e.target.value } })} aria-label="Tag" className="min-h-10 rounded-lg border border-line bg-white px-1 text-[14px]">
                  {Object.keys(TAGS).map((t) => <option key={t}>{t}</option>)}
                </select>
                <button className="min-h-10 rounded-lg bg-volt px-3 text-[14px] font-semibold text-white" aria-label={`Add task to ${col.name}`}>+</button>
              </form>
            </section>
          )
        })}
      </div>
      <p className="mt-4 text-[13px] text-sub">Drag cards between columns, or use the arrows. Double-click a title to edit it, click a priority to change it, and press / to search. Your board is saved in this browser.</p>
      <a href={PORTFOLIO_URL} className="mt-8 inline-flex min-h-10 items-center rounded-lg bg-volt px-4 text-[14px] font-semibold text-white transition-transform hover:-translate-y-0.5">← Built by Nutsa · back to portfolio</a>
      <footer className="mt-6 border-t border-line pt-4 text-[13px] text-sub">Tidy is a demo task board built with React and Tailwind CSS by Nutsa Razmadze.</footer>

      {undo && (
        <div role="status" className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-xl bg-ink px-4 py-3 text-[14px] text-white shadow-xl">
          Task deleted <button onClick={restore} className="min-h-9 rounded-md bg-white/10 px-3 font-semibold text-blue-300">Undo</button>
        </div>
      )}
    </div>
  )
}
