import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useSettings } from '../lib/settings'
import { Text, MediaPicker, ListEditor, Field } from './ui'

const TABS = [
  ['identity', 'Identité & logo'],
  ['home', 'Accueil'],
  ['studio', 'Studio & équipe'],
  ['services', 'Expertise'],
  ['contact', 'Contact & WhatsApp'],
  ['labels', 'Menu & SEO'],
]

const getPath = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj)
function setPath(obj, path, v) {
  const keys = path.split('.')
  let o = obj
  keys.slice(0, -1).forEach((k) => { o[k] = o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) ? o[k] : {}; o = o[k] })
  o[keys.at(-1)] = v
}

// Text input bound to a translatable path (defined at module level so inputs keep focus)
function T({ ctx, label, path, ...rest }) {
  return <Text label={label} value={ctx.g(path)} onChange={ctx.set(path)} placeholder={ctx.ph(path)} {...rest} />
}

export function LangToggle({ lang, setLang }) {
  return (
    <div className="a-lang">
      <button type="button" className={lang === 'fr' ? 'on' : ''} onClick={() => setLang('fr')}>FR</button>
      <button type="button" className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button>
    </div>
  )
}

export default function AdminSettings() {
  const { raw, reload } = useSettings()
  const [d, setD] = useState(null)
  const [tab, setTab] = useState('identity')
  const [lang, setLang] = useState('fr')
  const [saved, setSaved] = useState('')
  const [dirty, setDirty] = useState(false)

  useEffect(() => { if (raw && !d) setD(structuredClone(raw)) }, [raw, d])
  useEffect(() => {
    const warn = (e) => { if (dirty) { e.preventDefault(); e.returnValue = '' } }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  if (!d) return <p className="a-muted">Chargement…</p>

  const en = lang === 'en'
  const fr = !en
  // Language-aware get / set for translatable text: English lives under d.en
  const g = (path) => getPath(en ? d.en || {} : d, path)
  const set = (path, always = false) => (v) => {
    const copy = structuredClone(d)
    if (en && !always) { copy.en = copy.en || {}; setPath(copy.en, path, v) } else setPath(copy, path, v)
    setD(copy); setDirty(true)
  }
  const ph = (path) => (en ? getPath(d, path) || '' : undefined) // French text shown as placeholder in English mode

  const ctx = { g, set, ph }

  // Lists: in English, items follow the French list (same order); only text fields are translated
  const listItems = (path) => {
    if (!en) return getPath(d, path) || []
    const base = getPath(d, path) || []
    const tr = getPath(d.en || {}, path) || []
    return base.map((_, i) => tr[i] || {})
  }

  const save = async () => {
    setSaved('saving')
    const { error } = await supabase.from('site_settings').upsert({ id: 'main', data: d, updated_at: new Date().toISOString() })
    if (error) { setSaved(''); return alert(error.message) }
    await reload()
    setDirty(false)
    setSaved('ok')
    setTimeout(() => setSaved(''), 2000)
  }

  return (
    <div>
      <div className="a-head a-head--sticky">
        <div><h1>Contenu du site</h1><p className="a-muted">Textes, images, logo, contact. Clique sur Enregistrer pour publier.</p></div>
        <div className="a-head__actions">
          <LangToggle lang={lang} setLang={setLang} />
          <button className="a-btn a-btn--primary" onClick={save}>{saved === 'saving' ? 'Enregistrement…' : saved === 'ok' ? 'Enregistré ✓' : dirty ? 'Enregistrer •' : 'Enregistrer'}</button>
        </div>
      </div>

      {en && <div className="a-banner">Tu modifies la version <strong>anglaise</strong>. Le texte français s’affiche en gris : laisse un champ vide pour garder le français. Les images, le logo et les coordonnées sont communs aux deux langues.</div>}

      <div className="a-tabs">
        {TABS.map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
      </div>

      {tab === 'identity' && (
        <div className="a-card">
          <h2>Identité</h2>
          {fr && (
            <>
              <MediaPicker label="Logo de l’en-tête (horizontal)" hint="PNG sur fond transparent, format allongé. Il passe automatiquement en blanc sur les photos. Sans logo, le nom s’affiche en texte." accept="image/*" url={d.logo_url} type="image" onChange={(url) => set('logo_url', true)(url)} />
              <MediaPicker label="Logo complet (pied de page)" hint="Version complète avec le slogan, affichée en blanc dans le pied de page. Optionnel." accept="image/*" url={d.logo_full_url} type="image" onChange={(url) => set('logo_full_url', true)(url)} />
              <MediaPicker label="Icône d’onglet (favicon)" hint="Image carrée, par exemple le symbole seul." accept="image/*" url={d.favicon_url} type="image" onChange={(url) => set('favicon_url', true)(url)} />
              <div className="a-grid2">
                <Text label="Nom de l’entreprise" hint="Utilisé partout sur le site." value={d.company_name} onChange={set('company_name', true)} />
                <Text label="Nom court" value={d.short_name} onChange={set('short_name', true)} />
                <Text label="Ville (en-tête et pied de page)" value={d.city} onChange={set('city', true)} />
                <Field label="Fuseau horaire de l’horloge">
                  <select value={d.timezone || 'Africa/Ouagadougou'} onChange={(e) => set('timezone', true)(e.target.value)}>
                    {['Africa/Ouagadougou', 'Europe/Istanbul', 'Europe/Brussels', 'Europe/Paris', 'Africa/Abidjan', 'Africa/Dakar', 'Asia/Kuala_Lumpur', 'Asia/Ho_Chi_Minh'].map((z) => <option key={z} value={z}>{z.replace('_', ' ')}</option>)}
                  </select>
                </Field>
                <Text label="Coordonnées GPS (pied de page)" value={d.coordinates} onChange={set('coordinates', true)} />
                <Field label="Couleur d’accent" hint="Utilisée avec parcimonie (survols, détails).">
                  <div className="a-color"><input type="color" value={d.accent_color || '#b4532a'} onChange={(e) => set('accent_color', true)(e.target.value)} /><input value={d.accent_color || ''} onChange={(e) => set('accent_color', true)(e.target.value)} /></div>
                </Field>
              </div>
            </>
          )}
          <T ctx={ctx} label="Activité (sous le nom)" path="tagline" />
        </div>
      )}

      {tab === 'home' && (
        <div className="a-card">
          <h2>Page d’accueil</h2>
          {fr && <MediaPicker label="Image ou vidéo plein écran" hint="Une vidéo de chantier en boucle fait beaucoup d’effet (sans son, 50 Mo max)." url={d.hero?.media_url} type={d.hero?.media_type} onChange={(url, type) => { setD({ ...d, hero: { ...d.hero, media_url: url, media_type: type } }); setDirty(true) }} />}
          <T ctx={ctx} label="Grand titre" hint="Retour à la ligne = nouvelle ligne sur le site." path="hero.title" multiline rows={2} />
          <T ctx={ctx} label="Sous-titre" path="hero.subtitle" />
          <T ctx={ctx} label="Petit titre du manifeste" path="intro.label" />
          <T ctx={ctx} label="Manifeste (grand texte sur fond noir)" path="intro.text" multiline rows={4} />
        </div>
      )}

      {tab === 'studio' && (
        <div className="a-card">
          <h2>Page Studio</h2>
          <T ctx={ctx} label="Titre" path="studio.title" />
          {fr && <MediaPicker label="Grande image" url={d.studio?.image_url} type="image" onChange={(url) => set('studio.image_url', true)(url)} />}
          <T ctx={ctx} label="Texte" hint="Laisse une ligne vide entre deux paragraphes. Le premier paragraphe s’affiche en grand." path="studio.text" multiline rows={8} />
          <ListEditor
            label="Chiffres clés" items={listItems('studio.stats')} onChange={set('studio.stats')} fixed={en} placeholders={en ? d.studio?.stats : undefined}
            fields={en ? [{ key: 'label', label: 'Libellé' }] : [{ key: 'value', label: 'Chiffre (ex. 10+)' }, { key: 'label', label: 'Libellé (ex. Projets)' }]}
            addLabel="Ajouter un chiffre" empty="Aucun chiffre (la section est masquée)."
          />
          <ListEditor
            label="Équipe" items={listItems('team')} onChange={set('team')} fixed={en} placeholders={en ? d.team : undefined} folder="team"
            fields={en ? [{ key: 'role', label: 'Rôle' }] : [{ key: 'photo_url', label: 'Photo', type: 'image' }, { key: 'name', label: 'Nom' }, { key: 'role', label: 'Rôle (ex. Fondateur)' }]}
            hint={fr ? 'Clique sur la vignette pour téléverser une photo. Elle s’affiche en noir et blanc sur le site.' : undefined}
            addLabel="Ajouter une personne" empty="Aucun membre (la section est masquée)."
          />
        </div>
      )}

      {tab === 'services' && (
        <div className="a-card">
          <h2>Expertise / services</h2>
          <div className="a-grid2">
            <T ctx={ctx} label="Titre de la section (accueil)" path="labels.services" />
            <T ctx={ctx} label="Nom de la page et du menu" path="labels.expertise" />
          </div>
          <T ctx={ctx} label="Introduction de la page Expertise" path="expertise.intro" multiline rows={3} />
          <ListEditor
            label="Services" items={listItems('services')} onChange={set('services')} fixed={en} placeholders={en ? d.services : undefined} folder="services"
            fields={en ? [{ key: 'title', label: 'Title' }, { key: 'text', label: 'Description', multiline: true }] : [{ key: 'image_url', label: 'Image', type: 'image' }, { key: 'title', label: 'Titre' }, { key: 'text', label: 'Description', multiline: true }]}
            hint={fr ? 'L’image (optionnelle) apparaît au survol de la ligne sur ordinateur.' : undefined}
            addLabel="Ajouter un service"
          />
        </div>
      )}

      {tab === 'contact' && (
        <div className="a-card">
          <h2>Contact</h2>
          <T ctx={ctx} label="Phrase d’appel" path="contact.title" />
          {fr && (
            <div className="a-grid2">
              <Text label="WhatsApp" hint="Avec l’indicatif pays, ex. +226 70 00 00 00. Affiche un bouton WhatsApp sur tout le site." value={d.contact?.whatsapp} onChange={set('contact.whatsapp', true)} />
              <Text label="Téléphone" value={d.contact?.phone} onChange={set('contact.phone', true)} />
              <Text label="E-mail" value={d.contact?.email} onChange={set('contact.email', true)} />
            </div>
          )}
          <div className="a-grid2">
            <T ctx={ctx} label="Adresse" path="contact.address" />
            <T ctx={ctx} label="Horaires" path="contact.hours" />
          </div>
          {fr && (
            <>
              <h2>Réseaux sociaux</h2>
              <p className="a-muted a-small">Laisse vide pour masquer.</p>
              <div className="a-grid2">
                {['instagram', 'linkedin', 'facebook', 'tiktok', 'youtube', 'behance'].map((k) => (
                  <Text key={k} label={k[0].toUpperCase() + k.slice(1)} placeholder="https://…" value={d.socials?.[k]} onChange={set(`socials.${k}`, true)} />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'labels' && (
        <div className="a-card">
          <h2>Menu</h2>
          <div className="a-grid2">
            <T ctx={ctx} label="Lien Projets" path="labels.projects" />
            <T ctx={ctx} label="Lien Studio" path="labels.studio" />
            <T ctx={ctx} label="Lien Contact" path="labels.contact" />
            <T ctx={ctx} label="Lien « tous les projets »" path="labels.all_projects" />
          </div>
          <h2>Référencement Google</h2>
          <T ctx={ctx} label="Titre de l’onglet" path="seo.title" />
          <T ctx={ctx} label="Description Google" path="seo.description" multiline rows={2} />
        </div>
      )}
    </div>
  )
}
