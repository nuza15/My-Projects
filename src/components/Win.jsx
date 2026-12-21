import { useCallback, useRef, useState } from 'react'
import Icon from './Icons'

let Z = 20

// Drag an element around. With desktopOnly, dragging only works on wide screens.
export function useDrag({ desktopOnly = false } = {}) {
  const ref = useRef(null)
  const onPointerDown = useCallback((e) => {
    if (e.button !== 0) return
    if (desktopOnly && !matchMedia('(min-width: 768px)').matches) return
    if (e.target.closest('button,a,input,textarea,[data-nodrag]')) return
    const el = ref.current
    if (!el) return
    e.preventDefault()
    const sx = e.clientX, sy = e.clientY
    const ox = +el.dataset.x || 0, oy = +el.dataset.y || 0
    el.style.zIndex = String(++Z)
    el.style.cursor = 'grabbing'
    const move = (ev) => {
      const x = ox + ev.clientX - sx, y = oy + ev.clientY - sy
      el.dataset.x = x; el.dataset.y = y
      el.style.translate = `${x}px ${y}px`
    }
    const up = () => {
      el.style.cursor = ''
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
    }
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
  }, [desktopOnly])
  return [ref, onPointerDown]
}

// A year-2000 desktop window: drag it by its title bar, minimise it, or close it.
export default function Win({ title, icon = 'folder', className = '', bodyClass = 'p-4 sm:p-5', children }) {
  const [ref, down] = useDrag({ desktopOnly: true })
  const [min, setMin] = useState(false)
  const [closed, setClosed] = useState(false)

  if (closed) {
    return (
      <button type="button" onClick={() => setClosed(false)} className="win flex min-h-11 w-fit items-center gap-2 px-4 pixel text-[13px] hover:bg-lime">
        <Icon name={icon} className="size-4" /> {title} <span className="opacity-60">· click to reopen</span>
      </button>
    )
  }
  return (
    <div ref={ref} className={`win relative ${className}`}>
      <div className="win-bar cursor-grab select-none touch-none md:touch-auto" onPointerDown={down}>
        <Icon name={icon} className="size-4 shrink-0" />
        <span className="truncate">{title}</span>
        <span className="ml-auto flex gap-1">
          <button type="button" className="win-btn" aria-label={min ? 'Restore' : 'Minimise'} onClick={() => setMin((m) => !m)}>{min ? '□' : '_'}</button>
          <button type="button" className="win-btn hover:bg-pink hover:text-white" aria-label="Close" onClick={() => setClosed(true)}>×</button>
        </span>
      </div>
      {!min && <div className={bodyClass}>{children}</div>}
    </div>
  )
}
