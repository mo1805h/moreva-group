import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { uploadFile, slugify, guessType } from '../lib/media'
import Media from '../components/Media'
import { Text, Toggle, MediaPicker } from './ui'
import { LangToggle } from './AdminSettings'

const FIELDS = ['title', 'slug', 'location', 'year', 'category', 'status', 'area', 'client', 'summary', 'description', 'cover_url', 'cover_type', 'published', 'featured', 'title_en', 'location_en', 'category_en', 'status_en', 'client_en', 'summary_en', 'description_en']

export default function ProjectEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [p, setP] = useState(null)
  const [media, setMedia] = useState([])
  const [saved, setSaved] = useState('')
  const [uploading, setUploading] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [lang, setLang] = useState('fr')
  const fileInput = useRef(null)

  useEffect(() => {
    supabase.from('projects').select('*').eq('id', id).single().then(({ data }) => setP(data))
    loadMedia()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])
  const loadMedia = () => supabase.from('project_media').select('*').eq('project_id', id).order('sort_order').then(({ data }) => setMedia(data || []))

  if (!p) return <p className="a-muted">Chargement…</p>
  const set = (k) => (v) => setP({ ...p, [k]: v })

  const save = async () => {
    setSaved('saving')
    const payload = Object.fromEntries(FIELDS.map((k) => [k, p[k]]))
    payload.slug = slugify(payload.slug || payload.title) || `projet-${Date.now().toString(36)}`
    payload.updated_at = new Date().toISOString()
    const { error } = await supabase.from('projects').update(payload).eq('id', id)
    if (error) { setSaved(''); return alert(error.code === '23505' ? 'Cette adresse (slug) est déjà utilisée par un autre projet.' : error.message) }
    setP({ ...p, slug: payload.slug })
    setSaved('ok')
    setTimeout(() => setSaved(''), 2000)
  }

  const remove = async () => {
    if (!confirm(`Supprimer définitivement « ${p.title} » et toutes ses photos/vidéos ? Cette action est irréversible.`)) return
    await supabase.from('projects').delete().eq('id', id)
    navigate('/admin')
  }

  const addFiles = async (files) => {
    const arr = [...files]
    let order = Math.max(0, ...media.map((m) => m.sort_order || 0))
    for (let i = 0; i < arr.length; i++) {
      setUploading(`Envoi ${i + 1} / ${arr.length} : ${arr[i].name}`)
      try {
        const r = await uploadFile(arr[i], `projects/${id}`)
        order += 1
        await supabase.from('project_media').insert({ project_id: id, url: r.url, type: r.type, sort_order: order })
      } catch (ex) { alert(ex.message) }
    }
    setUploading('')
    loadMedia()
  }

  const addVideoLink = async () => {
    if (!videoUrl.trim()) return
    const type = guessType(videoUrl)
    const order = Math.max(0, ...media.map((m) => m.sort_order || 0)) + 1
    await supabase.from('project_media').insert({ project_id: id, url: videoUrl.trim(), type: type === 'image' ? 'image' : type, sort_order: order })
    setVideoUrl('')
    loadMedia()
  }

  const moveMedia = async (i, d) => {
    const j = i + d
    if (j < 0 || j >= media.length) return
    const copy = [...media];[copy[i], copy[j]] = [copy[j], copy[i]]
    setMedia(copy)
    await Promise.all(copy.map((m, k) => supabase.from('project_media').update({ sort_order: k + 1 }).eq('id', m.id)))
  }
  const captionMedia = (m, caption) => {
    const key = lang === 'en' ? 'caption_en' : 'caption'
    setMedia(media.map((x) => (x.id === m.id ? { ...x, [key]: caption } : x)))
  }
  const saveCaption = (m) => supabase.from('project_media').update({ caption: m.caption, caption_en: m.caption_en }).eq('id', m.id)
  const deleteMedia = async (m) => {
    if (!confirm('Retirer ce média du projet ?')) return
    await supabase.from('project_media').delete().eq('id', m.id)
    const marker = '/storage/v1/object/public/media/'
    if (m.url.includes(marker)) await supabase.storage.from('media').remove([m.url.split(marker)[1]])
    loadMedia()
  }
  const useAsCover = (m) => setP({ ...p, cover_url: m.url, cover_type: m.type === 'video' ? 'video' : 'image' })

  return (
    <div>
      <div className="a-head a-head--sticky">
        <div>
          <Link to="/admin" className="a-link">← Projets</Link>
          <h1>{p.title || 'Sans titre'}</h1>
        </div>
        <div className="a-head__actions">
          <LangToggle lang={lang} setLang={setLang} />
          {p.published && <a className="a-btn" href={`${import.meta.env.BASE_URL}projets/${p.slug}`} target="_blank" rel="noreferrer">Voir ↗</a>}
          <button className="a-btn a-btn--primary" onClick={save}>{saved === 'saving' ? 'Enregistrement…' : saved === 'ok' ? 'Enregistré ✓' : 'Enregistrer'}</button>
        </div>
      </div>

      {lang === 'fr' && (
      <div className="a-card">
        <h2>Informations</h2>
        <div className="a-grid2">
          <Text label="Titre" value={p.title} onChange={set('title')} />
          <Text label="Adresse de la page (slug)" hint={`/projets/${slugify(p.slug || p.title)}`} value={p.slug} onChange={set('slug')} />
          <Text label="Lieu" value={p.location} onChange={set('location')} placeholder="Ouagadougou, Burkina Faso" />
          <Text label="Année" value={p.year} onChange={set('year')} placeholder="2026" />
          <Text label="Catégorie" value={p.category} onChange={set('category')} placeholder="Résidentiel, Culturel, Construction…" />
          <Text label="Statut" value={p.status} onChange={set('status')} placeholder="Concept, En cours, Livré…" />
          <Text label="Surface" value={p.area} onChange={set('area')} placeholder="320 m²" />
          <Text label="Client" value={p.client} onChange={set('client')} placeholder="Privé" />
        </div>
        <Text label="Résumé (une phrase forte)" value={p.summary} onChange={set('summary')} multiline rows={2} />
        <Text label="Description" hint="Laisse une ligne vide entre deux paragraphes." value={p.description} onChange={set('description')} multiline rows={8} />
        <div className="a-row">
          <Toggle label="Publié (visible sur le site)" checked={p.published} onChange={set('published')} />
          <Toggle label="À la une (page d’accueil)" checked={p.featured} onChange={set('featured')} />
        </div>
      </div>
      )}

      {lang === 'en' && (
        <div className="a-card">
          <div className="a-banner">Version <strong>anglaise</strong> : le texte français s’affiche en gris. Laisse un champ vide pour garder le français. Photos et vidéos sont communes aux deux langues.</div>
          <h2>Informations (anglais)</h2>
          <div className="a-grid2">
            <Text label="Titre" value={p.title_en} placeholder={p.title} onChange={set('title_en')} />
            <Text label="Lieu" value={p.location_en} placeholder={p.location} onChange={set('location_en')} />
            <Text label="Catégorie" value={p.category_en} placeholder={p.category} onChange={set('category_en')} />
            <Text label="Statut" value={p.status_en} placeholder={p.status} onChange={set('status_en')} />
            <Text label="Client" value={p.client_en} placeholder={p.client} onChange={set('client_en')} />
          </div>
          <Text label="Résumé" value={p.summary_en} placeholder={p.summary} onChange={set('summary_en')} multiline rows={2} />
          <Text label="Description" hint="Laisse une ligne vide entre deux paragraphes." value={p.description_en} placeholder={p.description} onChange={set('description_en')} multiline rows={8} />
        </div>
      )}

      <div className="a-card">
        <h2>Image ou vidéo de couverture</h2>
        <MediaPicker label="Couverture" folder={`projects/${id}`} url={p.cover_url} type={p.cover_type} onChange={(url, type) => setP({ ...p, cover_url: url, cover_type: type })} hint="Une vidéo de couverture se lance en boucle, sans son. Pense à cliquer sur Enregistrer." />
      </div>

      <div className="a-card">
        <h2>Galerie — photos, plans, vidéos de chantier</h2>
        <div
          className="a-drop"
          onClick={() => fileInput.current.click()}
          onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('over') }}
          onDragLeave={(e) => e.currentTarget.classList.remove('over')}
          onDrop={(e) => { e.preventDefault(); e.currentTarget.classList.remove('over'); addFiles(e.dataTransfer.files) }}
        >
          {uploading || 'Glisse tes photos et vidéos ici, ou clique pour choisir (plusieurs fichiers possibles)'}
          <input ref={fileInput} type="file" multiple accept="image/*,video/*" hidden onChange={(e) => { addFiles(e.target.files); e.target.value = '' }} />
        </div>
        <div className="a-row a-row--url">
          <input placeholder="Ou colle un lien YouTube / Vimeo (vidéos longues ou lourdes)" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} />
          <button className="a-btn" onClick={addVideoLink}>Ajouter le lien</button>
        </div>
        <p className="a-muted a-small">Photos : redimensionnées automatiquement. Vidéos : 50 Mo maximum par fichier ; au-delà, utilise YouTube.</p>

        <div className="a-media">
          {media.map((m, i) => (
            <div className="a-media__item" key={m.id}>
              <div className="a-media__preview"><Media url={m.url} type={m.type} autoPlay={m.type === 'video'} /></div>
              <input placeholder={lang === 'en' ? (m.caption || 'Caption (optional)') : 'Légende (optionnel)'} value={(lang === 'en' ? m.caption_en : m.caption) || ''} onChange={(e) => captionMedia(m, e.target.value)} onBlur={() => saveCaption(m)} />
              <div className="a-media__tools">
                <button onClick={() => moveMedia(i, -1)} disabled={i === 0} title="Avant">←</button>
                <button onClick={() => moveMedia(i, 1)} disabled={i === media.length - 1} title="Après">→</button>
                {m.type !== 'embed' && <button onClick={() => useAsCover(m)} title="Utiliser comme couverture">Couverture</button>}
                <button onClick={() => deleteMedia(m)} title="Supprimer">✕</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="a-card a-card--danger">
        <h2>Zone sensible</h2>
        <button className="a-btn a-btn--danger" onClick={remove}>Supprimer ce projet</button>
      </div>
    </div>
  )
}
