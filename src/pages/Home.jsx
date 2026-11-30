import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useSettings } from '../lib/settings'
import Media from '../components/Media'
import Reveal from '../components/Reveal'
import WordReveal from '../components/WordReveal'
import ServiceList from '../components/ServiceList'
import { useLang, localizeProject } from '../lib/i18n'

export default function Home() {
  const { settings } = useSettings()
  const { lang, t } = useLang()
  const [rows, setProjects] = useState([])
  const projects = rows.map((p) => localizeProject(p, lang))
  const [current, setCurrent] = useState(0)
  const slidesRef = useRef(null)

  useEffect(() => {
    supabase.from('projects').select('*').eq('published', true).eq('featured', true)
      .order('sort_order').then(({ data }) => setProjects(data || []))
  }, [])

  // Track which full-screen slide is in view (for the side index)
  useEffect(() => {
    const on = () => setCurrent(Math.max(0, Math.round(window.scrollY / window.innerHeight)))
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const h = settings.hero
  const l = settings.labels
  const total = projects.length + 1
  const goTo = (i) => window.scrollTo({ top: i * window.innerHeight, behavior: 'smooth' })

  return (
    <main className="home">
      {/* Full-screen stacked slides: hero, then each featured project */}
      <section className="slides" ref={slidesRef}>
        <div className="slide slide--hero">
          <Media url={h.media_url} type={h.media_type} autoPlay eager className="slide__media" alt={settings.company_name} />
          <div className="slide__shade" />
          <div className="slide__content">
            <p className="slide__kicker">{settings.tagline}</p>
            <h1 className="hero-title">{h.title}</h1>
            <div className="slide__bar">
              <span>{h.subtitle}</span>
              <span className="slide__scroll">{t('scroll')}</span>
            </div>
          </div>
        </div>
        {projects.map((p, i) => (
          <Link to={`/projets/${p.slug}`} className="slide" key={p.id} data-cursor={t('view_project')}>
            <Media url={p.cover_url} type={p.cover_type} autoPlay className="slide__media" alt={p.title} />
            <div className="slide__shade" />
            <div className="slide__content">
              <div className="slide__bar slide__bar--project">
                <span className="slide__num">{String(i + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span>
                <span className="slide__title">{p.title}</span>
                <span>{[p.location, p.year].filter(Boolean).join(' — ')}</span>
                <span className="slide__cat">{p.category}</span>
              </div>
            </div>
          </Link>
        ))}
        <ol className={`slide-index ${current > total - 1 ? 'is-hidden' : ''}`} aria-hidden>
          {Array.from({ length: total }).map((_, i) => (
            <li key={i}><button className={current === i ? 'on' : ''} onClick={() => goTo(i)} /></li>
          ))}
        </ol>
      </section>

      <section className="statement">
        <div className="statement__inner wrap">
          <p className="label">{settings.intro.label}</p>
          <WordReveal text={settings.intro.text} className="statement__text" />
          <Reveal className="statement__links">
            <Link to="/projets" className="btn-line">{l.all_projects} <span>→</span></Link>
            <Link to="/studio" className="btn-line">{l.studio} <span>→</span></Link>
          </Reveal>
        </div>
      </section>

      {settings.services?.length > 0 && (
        <section className="home-expertise wrap">
          <div className="sec-head">
            <p className="label">{l.services}</p>
            <Link to="/expertise" className="link-line">{l.expertise || 'Expertise'} →</Link>
          </div>
          <ServiceList services={settings.services} />
        </section>
      )}

      {settings.studio?.stats?.length > 0 && (
        <section className="home-figures wrap">
          {settings.studio.stats.map((st, i) => (
            <Reveal key={i} className="figure" delay={i * 90}>
              <span className="figure__value">{st.value}</span>
              <span className="figure__label">{st.label}</span>
            </Reveal>
          ))}
        </section>
      )}
    </main>
  )
}
