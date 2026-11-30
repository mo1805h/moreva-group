import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useSettings } from '../lib/settings'
import Media from '../components/Media'
import Reveal from '../components/Reveal'
import { useLang, localizeProject } from '../lib/i18n'

export default function Projects() {
  const { settings } = useSettings()
  const { lang, t } = useLang()
  const [rows, setRows] = useState(null)
  const [cat, setCat] = useState('all')
  const [view, setView] = useState('grid')
  const [hover, setHover] = useState(null)

  useEffect(() => {
    supabase.from('projects').select('*').eq('published', true).order('sort_order')
      .then(({ data }) => setRows(data || []))
  }, [])

  const projects = useMemo(() => rows && rows.map((p) => localizeProject(p, lang)), [rows, lang])
  useEffect(() => { setCat('all') }, [lang])
  const cats = useMemo(() => [...new Set((projects || []).map((p) => p.category).filter(Boolean))], [projects])
  const list = (projects || []).filter((p) => cat === 'all' || p.category === cat)

  return (
    <main className="page wrap">
      <div className="page-head">
        <p className="label">{settings.company_name} — {t('index')}</p>
        <h1 className="page-title">{settings.labels.projects} <sup>{list.length}</sup></h1>
        <div className="toolbar">
          <div className="filters">
            <button className={cat === 'all' ? 'on' : ''} onClick={() => setCat('all')}>{t('all')}</button>
            {cats.map((c) => <button key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}
          </div>
          <div className="filters">
            <button className={view === 'grid' ? 'on' : ''} onClick={() => setView('grid')}>{t('grid')}</button>
            <button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}>{t('list')}</button>
          </div>
        </div>
      </div>

      {projects === null ? <p className="muted">{t('loading')}</p> : list.length === 0 ? <p className="muted">{t('no_projects')}</p> : view === 'grid' ? (
        <div className="pgrid">
          {list.map((p, i) => (
            <Reveal key={p.id} className="pgrid__item" delay={(i % 3) * 70}>
              <Link to={`/projets/${p.slug}`} data-cursor={t('view')}>
                <div className="card__img"><Media url={p.cover_url} type={p.cover_type} autoPlay alt={p.title} /></div>
                <div className="card__meta">
                  <span className="card__num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="card__title">{p.title}</span>
                  <span className="card__loc">{[p.location, p.year].filter(Boolean).join(', ')}</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="plist" onMouseLeave={() => setHover(null)}>
          <div className="plist__row plist__row--head">
            <span>{t('project')}</span><span>{t('location')}</span><span>{t('category')}</span><span>{t('status')}</span><span>{t('year')}</span>
          </div>
          {list.map((p) => (
            <Link key={p.id} to={`/projets/${p.slug}`} className="plist__row" data-cursor={t('view')} onMouseEnter={() => setHover(p)}>
              <span className="plist__title">{p.title}</span><span>{p.location}</span><span>{p.category}</span><span>{p.status}</span><span>{p.year}</span>
            </Link>
          ))}
          {hover && <div className="plist__preview"><Media url={hover.cover_url} type={hover.cover_type} autoPlay alt={hover.title} /></div>}
        </div>
      )}
    </main>
  )
}
