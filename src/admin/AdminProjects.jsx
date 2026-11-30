import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Media from '../components/Media'

export default function AdminProjects() {
  const [list, setList] = useState(null)
  const navigate = useNavigate()

  const load = () => supabase.from('projects').select('*').order('sort_order').then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])

  const create = async () => {
    const slug = `nouveau-projet-${Date.now().toString(36)}`
    const max = Math.max(0, ...(list || []).map((p) => p.sort_order || 0))
    const { data, error } = await supabase.from('projects').insert({ title: 'Nouveau projet', slug, sort_order: max + 1 }).select().single()
    if (error) return alert(error.message)
    navigate(`/admin/projets/${data.id}`)
  }

  const move = async (i, d) => {
    const j = i + d
    if (j < 0 || j >= list.length) return
    const a = list[i], b = list[j]
    const copy = [...list];[copy[i], copy[j]] = [b, a]
    setList(copy)
    await Promise.all(copy.map((p, k) => supabase.from('projects').update({ sort_order: k + 1 }).eq('id', p.id)))
  }

  const toggle = async (p, key) => {
    setList(list.map((x) => (x.id === p.id ? { ...x, [key]: !x[key] } : x)))
    await supabase.from('projects').update({ [key]: !p[key] }).eq('id', p.id)
  }

  return (
    <div>
      <div className="a-head">
        <div><h1>Projets</h1><p className="a-muted">L’ordre ici est l’ordre sur le site. « À la une » = affiché sur la page d’accueil.</p></div>
        <button className="a-btn a-btn--primary" onClick={create}>+ Nouveau projet</button>
      </div>
      {list === null ? <p className="a-muted">Chargement…</p> : list.length === 0 ? <p className="a-muted">Aucun projet. Clique sur « Nouveau projet ».</p> : (
        <div className="a-table">
          {list.map((p, i) => (
            <div className="a-prow" key={p.id}>
              <div className="a-prow__order">
                <button onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
                <button onClick={() => move(i, 1)} disabled={i === list.length - 1}>↓</button>
              </div>
              <Link to={`/admin/projets/${p.id}`} className="a-prow__thumb"><Media url={p.cover_url} type={p.cover_type} /></Link>
              <Link to={`/admin/projets/${p.id}`} className="a-prow__main">
                <strong>{p.title}</strong>
                <span className="a-muted">{[p.location, p.year, p.category].filter(Boolean).join(' · ') || '—'}</span>
              </Link>
              <div className="a-prow__flags">
                <button className={`a-chip ${p.published ? 'on' : ''}`} onClick={() => toggle(p, 'published')}>{p.published ? 'Publié' : 'Brouillon'}</button>
                <button className={`a-chip ${p.featured ? 'on' : ''}`} onClick={() => toggle(p, 'featured')}>{p.featured ? '★ À la une' : '☆ À la une'}</button>
              </div>
              <Link to={`/admin/projets/${p.id}`} className="a-btn">Modifier</Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
