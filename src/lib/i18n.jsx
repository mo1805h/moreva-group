import { createContext, useContext, useEffect, useState } from 'react'

export const LANGS = ['fr', 'en']

// Interface text that is not edited in the admin
const DICT = {
  fr: {
    scroll: 'Défiler ↓', view_project: 'Voir le projet', view: 'Voir', enlarge: 'Agrandir', next_cursor: 'Suivant', write: 'Écrire',
    all: 'Tout', grid: 'Grille', list: 'Liste', loading: 'Chargement…', no_projects: 'Aucun projet pour le moment.',
    project: 'Projet', location: 'Lieu', year: 'Année', category: 'Catégorie', status: 'Statut', area: 'Surface', client: 'Client',
    next_project: 'Projet suivant', not_found_project: 'Projet introuvable', back_projects: '← Projets',
    not_found: 'Page introuvable', back_home: '← Accueil', index: 'Index',
    the_office: 'Le bureau', team: 'Équipe',
    email: 'E-mail', phone: 'Téléphone', whatsapp: 'WhatsApp', address: 'Adresse', hours: 'Horaires',
    f_name: 'Nom', f_email: 'E-mail', f_phone: 'Téléphone', f_message: 'Votre projet',
    send: 'Envoyer →', sending: 'Envoi…', sent: 'Merci, votre message a bien été envoyé.', send_error: 'Une erreur est survenue. Réessayez ou écrivez-nous par e-mail.',
    wa_cta: 'Discuter sur WhatsApp', wa_message: 'Bonjour, je souhaite parler d’un projet.',
    k_firm: 'Maître d’œuvre', k_contact: 'Contact', k_address: 'Adresse', k_social: 'Réseaux', k_time: 'Heure locale', k_scale: 'Échelle', k_sheet: 'Planche', k_rev: 'Indice',
  },
  en: {
    scroll: 'Scroll ↓', view_project: 'View project', view: 'View', enlarge: 'Enlarge', next_cursor: 'Next', write: 'Write',
    all: 'All', grid: 'Grid', list: 'List', loading: 'Loading…', no_projects: 'No projects yet.',
    project: 'Project', location: 'Location', year: 'Year', category: 'Category', status: 'Status', area: 'Area', client: 'Client',
    next_project: 'Next project', not_found_project: 'Project not found', back_projects: '← Projects',
    not_found: 'Page not found', back_home: '← Home', index: 'Index',
    the_office: 'The office', team: 'Team',
    email: 'Email', phone: 'Phone', whatsapp: 'WhatsApp', address: 'Address', hours: 'Hours',
    f_name: 'Name', f_email: 'Email', f_phone: 'Phone', f_message: 'Your project',
    send: 'Send →', sending: 'Sending…', sent: 'Thank you, your message has been sent.', send_error: 'Something went wrong. Please try again or email us.',
    wa_cta: 'Chat on WhatsApp', wa_message: 'Hello, I would like to discuss a project.',
    k_firm: 'Practice', k_contact: 'Contact', k_address: 'Address', k_social: 'Social', k_time: 'Local time', k_scale: 'Scale', k_sheet: 'Sheet', k_rev: 'Revision',
  },
}

const Ctx = createContext({ lang: 'fr', setLang: () => {}, t: (k) => k })

function initialLang() {
  try {
    const q = new URLSearchParams(window.location.search).get('lang')
    if (LANGS.includes(q)) return q
    const saved = localStorage.getItem('lang')
    if (LANGS.includes(saved)) return saved
  } catch { /* storage unavailable */ }
  return (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en'
}

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(initialLang)
  const setLang = (l) => {
    setLangState(l)
    try { localStorage.setItem('lang', l) } catch { /* ignore */ }
  }
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  const t = (k) => DICT[lang][k] ?? DICT.fr[k] ?? k
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>
}

export const useLang = () => useContext(Ctx)

/** Merge English overrides over the French base: empty strings / empty arrays fall back to French */
export function overlay(base, over) {
  if (over === undefined || over === null || over === '') return base
  if (Array.isArray(over)) return over.length ? over.map((item, i) => (item && typeof item === 'object' ? overlay(base?.[i] ?? {}, item) : (item === '' ? base?.[i] : item))) : base
  if (typeof over === 'object' && base && typeof base === 'object' && !Array.isArray(base)) {
    const out = { ...base }
    for (const k of Object.keys(over)) out[k] = overlay(base[k], over[k])
    return out
  }
  return over
}

const PROJECT_FIELDS = ['title', 'location', 'category', 'status', 'client', 'summary', 'description']
/** Return a project with English fields swapped in (falls back to French when empty) */
export function localizeProject(p, lang) {
  if (!p || lang === 'fr') return p
  const out = { ...p }
  for (const f of PROJECT_FIELDS) if (p[`${f}_en`]) out[f] = p[`${f}_en`]
  return out
}
export function localizeMedia(m, lang) {
  return lang === 'en' && m.caption_en ? { ...m, caption: m.caption_en } : m
}
