import { useState } from 'react'
import Reveal from './Reveal'
import Media from './Media'

/** Large numbered rows; hovering a row shows its image (if any) */
export default function ServiceList({ services = [], dark = false }) {
  const [active, setActive] = useState(null)
  const img = active !== null ? services[active]?.image_url : null
  return (
    <div className={`slist ${dark ? 'slist--dark' : ''}`} onMouseLeave={() => setActive(null)}>
      {services.map((s, i) => (
        <Reveal key={i} className={`slist__row ${active === i ? 'is-active' : ''}`} onMouseEnter={() => setActive(i)} delay={i * 50}>
          <span className="slist__num">{String(i + 1).padStart(2, '0')}</span>
          <h3 className="slist__title">{s.title}</h3>
          <p className="slist__text">{s.text}</p>
        </Reveal>
      ))}
      {img && <div className="slist__preview" key={img}><Media url={img} autoPlay /></div>}
    </div>
  )
}
