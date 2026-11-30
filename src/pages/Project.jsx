import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Media from '../components/Media'
import Reveal from '../components/Reveal'
import { useLang, localizeProject, localizeMedia } from '../lib/i18n'

export default function Project() {
  const { slug } = useParams()
  const { lang, t } = useLang()
  const [rawP, setP] = useState(undefined)
  const [rawMedia, setMedia] = useState([])
  const [rawNext, setNext] = useState(null)
  const p = rawP ? localizeProject(rawP, lang) : rawP
  const media = rawMedia.map((m) => localizeMedia(m, lang))
  const next = rawNext ? localizeProject(rawNext, lang) : null
  const [lightbox, setLightbox] = useState(null)

  useEffect(() => {
    let alive = true
    setP(undefined)
    ;(async () => {
      const { data } = await supabase.from('projects').select('*').eq('slug', slug).maybeSingle()
      if (!alive) return
      setP(data || null)
      if (!data) return
      const [{ data: m }, { data: all }] = await Promise.all([
        supabase.from('project_media').select('*').eq('project_id', data.id).order('sort_order'),
        supabase.from('projects').select('slug,title,title_en,cover_url,cover_type,sort_order').eq('published', true).order('sort_order'),
      ])
      if (!alive) return
      setMedia(m || [])
      const idx = (all || []).findIndex((x) => x.slug === data.slug)
      setNext(all && all.length > 1 ? all[(idx + 1) % all.length] : null)
    })()
    return () => { alive = false }
  }, [slug])

  useEffect(() => {
    if (lightbox === null) return
    const onKey = (e) => {
      if (e.key === 'Escape') setLightbox(null)
      if (e.key === 'ArrowRight') setLightbox((i) => (i + 1) % media.length)
      if (e.key === 'ArrowLeft') setLightbox((i) => (i - 1 + media.length) % media.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightbox, media.length])

  if (p === undefined) return <main className="page wrap"><p className="muted">{t('loading')}</p></main>
  if (p === null) return <main className="page wrap"><h1 className="page-title">{t('not_found_project')}</h1><Link to="/projets" className="link-line">{t('back_projects')}</Link></main>

  const facts = [[t('location'), p.location], [t('year'), p.year], [t('category'), p.category], [t('status'), p.status], [t('area'), p.area], [t('client'), p.client]].filter(([, v]) => v)

  return (
    <main className="project">
      <section className="project__hero">
        <Media url={p.cover_url} type={p.cover_type} autoPlay eager alt={p.title} />
      </section>
      <section className="project__head wrap">
        <div><p className="label">{[p.category, p.year].filter(Boolean).join(' — ')}</p><h1 className="project__title">{p.title}</h1></div>
        <dl className="facts">
          {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </section>
      <section className="project__body wrap">
        {p.summary && <Reveal as="p" className="project__summary">{p.summary}</Reveal>}
        {p.description && <Reveal className="project__text">{p.description.split(/\n{2,}/).map((t, i) => <p key={i}>{t}</p>)}</Reveal>}
      </section>

      {media.length > 0 && (
        <section className="gallery wrap">
          {media.map((m, i) => (
            <Reveal key={m.id} as="figure" className={`gallery__item gallery__item--${['full', 'half', 'half', 'offset'][i % 4]}`}>
              {m.type === 'image'
                ? <button className="gallery__btn" data-cursor={t('enlarge')} onClick={() => setLightbox(i)}><Media url={m.url} type="image" alt={m.caption || p.title} /></button>
                : <Media url={m.url} type={m.type} controls alt={m.caption || p.title} />}
              {m.caption && <figcaption>{m.caption}</figcaption>}
            </Reveal>
          ))}
        </section>
      )}

      {next && (
        <Link to={`/projets/${next.slug}`} className="next" data-cursor={t('next_cursor')}>
          <div className="next__img"><Media url={next.cover_url} type={next.cover_type} autoPlay alt={next.title} /></div>
          <div className="next__label wrap"><span className="label">{t('next_project')}</span><span className="next__title">{next.title} →</span></div>
        </Link>
      )}

      {lightbox !== null && media[lightbox] && (
        <div className="lightbox" onClick={() => setLightbox(null)}>
          <img src={media[lightbox].url} alt="" />
          <span className="lightbox__count">{lightbox + 1} / {media.length}</span>
        </div>
      )}
    </main>
  )
}
