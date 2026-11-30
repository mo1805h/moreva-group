import { useEffect, useState } from 'react'

export default function Clock({ timezone = 'Africa/Ouagadougou' }) {
  const fmt = () => {
    try {
      return new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: timezone }).format(new Date())
    } catch { return '' }
  }
  const [t, setT] = useState(fmt)
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 15000)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timezone])
  return <span className="clock">{t}</span>
}
