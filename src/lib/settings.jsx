import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from './supabase'

const Ctx = createContext(null)

export const DEFAULTS = {
  company_name: 'MORÉVA GROUP',
  short_name: 'MORÉVA',
  tagline: 'Architecture & Construction',
  accent_color: '#b4532a',
  hero: { title: '', subtitle: '', media_url: '', media_type: 'image' },
  intro: { label: '', text: '' },
  studio: { title: 'Le studio', text: '', image_url: '', stats: [] },
  services: [],
  contact: { title: '', email: '', phone: '', whatsapp: '', address: '', hours: '' },
  socials: {},
  labels: { projects: 'Projets', studio: 'Studio', contact: 'Contact', featured: 'Projets sélectionnés', all_projects: 'Tous les projets', services: 'Expertise', expertise: 'Expertise' },
  seo: { title: '', description: '' },
  footer_text: '',
  city: 'Ouagadougou',
  timezone: 'Africa/Ouagadougou',
  coordinates: '12°22′N  1°31′W',
  team: [],
}

function merge(base, over) {
  const out = { ...base }
  for (const k of Object.keys(over || {})) {
    const v = over[k]
    out[k] = v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])
      ? merge(base[k], v)
      : v
  }
  return out
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(null)

  const load = useCallback(async () => {
    const { data } = await supabase.from('site_settings').select('data').eq('id', 'main').maybeSingle()
    setSettings(merge(DEFAULTS, data?.data || {}))
  }, [])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    if (!settings) return
    document.documentElement.style.setProperty('--accent', settings.accent_color || '#b4532a')
    if (settings.seo?.title) document.title = settings.seo.title
    const meta = document.querySelector('meta[name="description"]')
    if (meta && settings.seo?.description) meta.setAttribute('content', settings.seo.description)
  }, [settings])

  return <Ctx.Provider value={{ settings, reload: load }}>{children}</Ctx.Provider>
}

export const useSettings = () => useContext(Ctx)
