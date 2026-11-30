import { Link } from 'react-router-dom'
import { useSettings } from '../lib/settings'
import Clock from './Clock'

const SOCIAL_LABELS = { instagram: 'Instagram', linkedin: 'LinkedIn', facebook: 'Facebook', tiktok: 'TikTok', youtube: 'YouTube', behance: 'Behance' }

/** Footer drawn like the title block (cartouche) of an architectural drawing sheet */
export default function Footer() {
  const { settings } = useSettings()
  const c = settings.contact
  const socials = Object.entries(settings.socials || {}).filter(([, v]) => v)
  const year = new Date().getFullYear()
  return (
    <footer className="footer">
      <Link to="/contact" className="footer__cta" data-cursor="Écrire">
        <span className="footer__cta-label">{settings.labels.contact}</span>
        <span className="footer__cta-text">{c.title || 'Parlons de votre projet.'}</span>
        <span className="footer__cta-arrow">→</span>
      </Link>

      <div className="cartouche">
        <div className="cartouche__cell cartouche__cell--brand">
          <span className="cartouche__k">Maître d’œuvre</span>
          <span className="cartouche__brand">{settings.company_name}</span>
          <span className="cartouche__v">{settings.tagline}</span>
        </div>
        <div className="cartouche__cell">
          <span className="cartouche__k">Contact</span>
          {c.email && <a href={`mailto:${c.email}`}>{c.email}</a>}
          {c.phone && <a href={`tel:${c.phone.replace(/\s/g, '')}`}>{c.phone}</a>}
        </div>
        <div className="cartouche__cell">
          <span className="cartouche__k">Adresse</span>
          <span>{c.address}</span>
          <span className="cartouche__v">{settings.coordinates}</span>
        </div>
        <div className="cartouche__cell">
          <span className="cartouche__k">Réseaux</span>
          {socials.length ? socials.map(([k, v]) => <a key={k} href={v} target="_blank" rel="noreferrer">{SOCIAL_LABELS[k] || k} ↗</a>) : <span>—</span>}
        </div>
        <div className="cartouche__cell cartouche__cell--small">
          <span className="cartouche__k">Heure locale</span>
          <span>{settings.city} <Clock timezone={settings.timezone} /></span>
        </div>
        <div className="cartouche__cell cartouche__cell--small">
          <span className="cartouche__k">Échelle</span><span>1 : 1</span>
        </div>
        <div className="cartouche__cell cartouche__cell--small">
          <span className="cartouche__k">Planche</span><span>A-001</span>
        </div>
        <div className="cartouche__cell cartouche__cell--small">
          <span className="cartouche__k">Indice</span><span>© {year}</span>
        </div>
      </div>
    </footer>
  )
}
