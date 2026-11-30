import { useEffect, useRef, useState } from 'react'

/** Text whose words light up one by one as the reader scrolls through it */
export default function WordReveal({ text = '', className = '' }) {
  const ref = useRef(null)
  const [progress, setProgress] = useState(0)
  const words = text.split(/\s+/).filter(Boolean)

  useEffect(() => {
    const on = () => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const p = (vh * 0.85 - r.top) / (r.height + vh * 0.35)
      setProgress(Math.max(0, Math.min(1, p)))
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const lit = Math.round(progress * words.length)
  return (
    <p ref={ref} className={`word-reveal ${className}`}>
      {words.map((w, i) => <span key={i} className={i < lit ? 'on' : ''}>{w} </span>)}
    </p>
  )
}
