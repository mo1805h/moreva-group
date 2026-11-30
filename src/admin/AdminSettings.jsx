import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useSettings } from '../lib/settings'
import { Text, MediaPicker, ListEditor, Field } from './ui'

const TABS = [
  ['identity', 'Identité'],
  ['home', 'Accueil'],
  ['studio', 'Studio'],
  ['services', 'Expertise'],
  ['contact', 'Contact & réseaux'],
  ['labels', 'Menu & SEO'],
]

export default function AdminSettings() {
  const { settings, reload } = useSettings()
  const [d, setD] = useState(null)
  const [tab, setTab] = useState('identity')
  const [saved, setSaved] = useState('')

  useEffect(() => { if (settings && !d) setD(structuredClone(settings)) }, [settings, d])
  if (!d) return <p className="a-muted">Chargement…</p>

  // set nested value: set('hero.title')(value)
  const set = (path) => (v) => {
    const copy = structuredClone(d)
    const keys = path.split('.')
    let o = copy
    keys.slice(0, -1).forEach((k) => { o[k] = o[k] && typeof o[k] === 'object' ? o[k] : {}; o = o[k] })
    o[keys.at(-1)] = v
    setD(copy)
  }

  const save = async () => {
    setSaved('saving')
    const { error } = await supabase.from('site_settings').upsert({ id: 'main', data: d, updated_at: new Date().toISOString() })
    if (error) { setSaved(''); return alert(error.message) }
    await reload()
    setSaved('ok')
    setTimeout(() => setSaved(''), 2000)
  }

  return (
    <div>
      <div className="a-head a-head--sticky">
        <div><h1>Contenu du site</h1><p className="a-muted">Tout le texte et les images du site. Clique sur Enregistrer pour publier.</p></div>
        <button className="a-btn a-btn--primary" onClick={save}>{saved === 'saving' ? 'Enregistrement…' : saved === 'ok' ? 'Enregistré ✓' : 'Enregistrer'}</button>
      </div>

      <div className="a-tabs">
        {TABS.map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
      </div>

      {tab === 'identity' && (
        <div className="a-card">
          <h2>Identité</h2>
          <div className="a-grid2">
            <Text label="Nom de l’entreprise" hint="Apparaît dans le logo, le pied de page et partout sur le site." value={d.company_name} onChange={set('company_name')} />
            <Text label="Nom court" value={d.short_name} onChange={set('short_name')} />
            <Text label="Activité" value={d.tagline} onChange={set('tagline')} />
            <Text label="Ville (en-tête et pied de page)" value={d.city} onChange={set('city')} />
            <Field label="Fuseau horaire de l’horloge">
              <select value={d.timezone || 'Africa/Ouagadougou'} onChange={(e) => set('timezone')(e.target.value)}>
                {['Africa/Ouagadougou', 'Europe/Istanbul', 'Europe/Brussels', 'Europe/Paris', 'Africa/Abidjan', 'Africa/Dakar', 'Asia/Kuala_Lumpur', 'Asia/Ho_Chi_Minh'].map((z) => <option key={z} value={z}>{z.replace('_', ' ')}</option>)}
              </select>
            </Field>
            <Text label="Coordonnées GPS (pied de page)" value={d.coordinates} onChange={set('coordinates')} />
            <Field label="Couleur d’accent" hint="Utilisée avec parcimonie (survols, détails).">
              <div className="a-color"><input type="color" value={d.accent_color || '#b4532a'} onChange={(e) => set('accent_color')(e.target.value)} /><input value={d.accent_color || ''} onChange={(e) => set('accent_color')(e.target.value)} /></div>
            </Field>
          </div>
          <MediaPicker label="Logo (optionnel)" hint="PNG ou SVG sur fond transparent. Sans logo, le nom s’affiche en texte." accept="image/*" url={d.logo_url} type="image" onChange={(url) => set('logo_url')(url)} />
          <Text label="Texte du pied de page" value={d.footer_text} onChange={set('footer_text')} />
        </div>
      )}

      {tab === 'home' && (
        <div className="a-card">
          <h2>Page d’accueil</h2>
          <MediaPicker label="Image ou vidéo plein écran" hint="Une vidéo de chantier en boucle fait beaucoup d’effet (sans son, 50 Mo max)." url={d.hero?.media_url} type={d.hero?.media_type} onChange={(url, type) => setD({ ...d, hero: { ...d.hero, media_url: url, media_type: type } })} />
          <Text label="Grand titre" hint="Retour à la ligne = nouvelle ligne sur le site." value={d.hero?.title} onChange={set('hero.title')} multiline rows={2} />
          <Text label="Sous-titre" value={d.hero?.subtitle} onChange={set('hero.subtitle')} />
          <Text label="Petit titre du manifeste" value={d.intro?.label} onChange={set('intro.label')} />
          <Text label="Manifeste (grand texte sous l’image)" value={d.intro?.text} onChange={set('intro.text')} multiline rows={4} />
        </div>
      )}

      {tab === 'studio' && (
        <div className="a-card">
          <h2>Page Studio</h2>
          <Text label="Titre" value={d.studio?.title} onChange={set('studio.title')} />
          <MediaPicker label="Grande image" url={d.studio?.image_url} type="image" onChange={(url) => set('studio.image_url')(url)} />
          <Text label="Texte" hint="Laisse une ligne vide entre deux paragraphes." value={d.studio?.text} onChange={set('studio.text')} multiline rows={8} />
          <ListEditor label="Chiffres clés" items={d.studio?.stats} onChange={set('studio.stats')} fields={[{ key: 'value', label: 'Chiffre (ex. 10+)' }, { key: 'label', label: 'Libellé (ex. Projets)' }]} addLabel="Ajouter un chiffre" />
          <ListEditor label="Équipe" items={d.team} onChange={set('team')} fields={[{ key: 'name', label: 'Nom' }, { key: 'role', label: 'Rôle (ex. Fondateur)' }, { key: 'photo_url', label: 'Lien de la photo (ou téléverse-la dans un projet et copie le lien)' }]} addLabel="Ajouter une personne" empty="Aucun membre pour l’instant." />
        </div>
      )}

      {tab === 'services' && (
        <div className="a-card">
          <h2>Expertise / services</h2>
          <div className="a-grid2">
            <Text label="Titre de la section (accueil)" value={d.labels?.services} onChange={set('labels.services')} />
            <Text label="Nom de la page et du menu" value={d.labels?.expertise} onChange={set('labels.expertise')} />
          </div>
          <Text label="Introduction de la page Expertise" value={d.expertise?.intro} onChange={set('expertise.intro')} multiline rows={3} />
          <ListEditor label="Services" items={d.services} onChange={set('services')} fields={[{ key: 'title', label: 'Titre' }, { key: 'text', label: 'Description', multiline: true }, { key: 'image_url', label: 'Lien d’une image affichée au survol (optionnel)' }]} addLabel="Ajouter un service" />
        </div>
      )}

      {tab === 'contact' && (
        <div className="a-card">
          <h2>Contact</h2>
          <Text label="Phrase d’appel" value={d.contact?.title} onChange={set('contact.title')} />
          <div className="a-grid2">
            <Text label="E-mail" value={d.contact?.email} onChange={set('contact.email')} />
            <Text label="Téléphone" value={d.contact?.phone} onChange={set('contact.phone')} />
            <Text label="WhatsApp" hint="Avec l’indicatif, ex. +226 70 00 00 00" value={d.contact?.whatsapp} onChange={set('contact.whatsapp')} />
            <Text label="Adresse" value={d.contact?.address} onChange={set('contact.address')} />
            <Text label="Horaires" value={d.contact?.hours} onChange={set('contact.hours')} />
          </div>
          <h2>Réseaux sociaux</h2>
          <p className="a-muted a-small">Laisse vide pour masquer.</p>
          <div className="a-grid2">
            {['instagram', 'linkedin', 'facebook', 'tiktok', 'youtube', 'behance'].map((k) => (
              <Text key={k} label={k[0].toUpperCase() + k.slice(1)} placeholder="https://…" value={d.socials?.[k]} onChange={set(`socials.${k}`)} />
            ))}
          </div>
        </div>
      )}

      {tab === 'labels' && (
        <div className="a-card">
          <h2>Menu</h2>
          <div className="a-grid2">
            <Text label="Lien Projets" value={d.labels?.projects} onChange={set('labels.projects')} />
            <Text label="Lien Studio" value={d.labels?.studio} onChange={set('labels.studio')} />
            <Text label="Lien Contact" value={d.labels?.contact} onChange={set('labels.contact')} />
            <Text label="Titre « projets à la une »" value={d.labels?.featured} onChange={set('labels.featured')} />
            <Text label="Lien « tous les projets »" value={d.labels?.all_projects} onChange={set('labels.all_projects')} />
          </div>
          <h2>Référencement Google</h2>
          <Text label="Titre de l’onglet" value={d.seo?.title} onChange={set('seo.title')} />
          <Text label="Description Google" value={d.seo?.description} onChange={set('seo.description')} multiline rows={2} />
        </div>
      )}
    </div>
  )
}
