import { useEffect, useRef, useState } from 'react'

/** Small label that follows the mouse over elements with data-cursor="…" */
export default function Cursor() {
  const ref = useRef(null)
  const [label, setLabel] = useState('')
  useEffect(() => {
    if (window.matchMedia('(hover: none)').matches) return
    let x = 0, y = 0, cx = 0, cy = 0, raf
    const move = (e) => {
      x = e.clientX; y = e.clientY
      const t = e.target.closest?.('[data-cursor]')
      setLabel(t ? t.getAttribute('data-cursor') : '')
    }
    const loop = () => {
      cx += (x - cx) * 0.2; cy += (y - cy) * 0.2
      if (ref.current) ref.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('mousemove', move, { passive: true })
    loop()
    return () => { window.removeEventListener('mousemove', move); cancelAnimationFrame(raf) }
  }, [])
  return <div ref={ref} className={`cursor ${label ? 'is-on' : ''}`}><span>{label}</span></div>
}
