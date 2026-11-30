import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useSettings } from '../lib/settings'
import Media from '../components/Media'
import Reveal from '../components/Reveal'

export default function Projects() {
  const { settings } = useSettings()
  const [projects, setProjects] = useState(null)
  const [cat, setCat] = useState('all')
  const [view, setView] = useState('grid')
  const [hover, setHover] = useState(null)

  useEffect(() => {
    supabase.from('projects').select('*').eq('published', true).order('sort_order')
      .then(({ data }) => setProjects(data || []))
  }, [])

  const cats = useMemo(() => [...new Set((projects || []).map((p) => p.category).filter(Boolean))], [projects])
  const list = (projects || []).filter((p) => cat === 'all' || p.category === cat)

  return (
    <main className="page wrap">
      <div className="page-head">
        <p className="label">{settings.company_name} — Index</p>
        <h1 className="page-title">{settings.labels.projects} <sup>{list.length}</sup></h1>
        <div className="toolbar">
          <div className="filters">
            <button className={cat === 'all' ? 'on' : ''} onClick={() => setCat('all')}>Tout</button>
            {cats.map((c) => <button key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}
          </div>
          <div className="filters">
            <button className={view === 'grid' ? 'on' : ''} onClick={() => setView('grid')}>Grille</button>
            <button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}>Liste</button>
          </div>
        </div>
      </div>

      {projects === null ? <p className="muted">Chargement…</p> : list.length === 0 ? <p className="muted">Aucun projet pour le moment.</p> : view === 'grid' ? (
        <div className="pgrid">
          {list.map((p, i) => (
            <Reveal key={p.id} className="pgrid__item" delay={(i % 3) * 70}>
              <Link to={`/projets/${p.slug}`} data-cursor="Voir">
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
            <span>Projet</span><span>Lieu</span><span>Catégorie</span><span>Statut</span><span>Année</span>
          </div>
          {list.map((p) => (
            <Link key={p.id} to={`/projets/${p.slug}`} className="plist__row" data-cursor="Voir" onMouseEnter={() => setHover(p)}>
              <span className="plist__title">{p.title}</span><span>{p.location}</span><span>{p.category}</span><span>{p.status}</span><span>{p.year}</span>
            </Link>
          ))}
          {hover && <div className="plist__preview"><Media url={hover.cover_url} type={hover.cover_type} autoPlay alt={hover.title} /></div>}
        </div>
      )}
    </main>
  )
}
