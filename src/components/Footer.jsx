import { Link } from 'react-router-dom'
import { useSettings } from '../lib/settings'
import { useLang } from '../lib/i18n'
import Clock from './Clock'
import { waLink } from './WhatsAppButton'

const SOCIAL_LABELS = { instagram: 'Instagram', linkedin: 'LinkedIn', facebook: 'Facebook', tiktok: 'TikTok', youtube: 'YouTube', behance: 'Behance' }

/** Footer drawn like the title block (cartouche) of an architectural drawing sheet */
export default function Footer() {
  const { settings } = useSettings()
  const { t } = useLang()
  const c = settings.contact
  const socials = Object.entries(settings.socials || {}).filter(([, v]) => v)
  const wa = waLink(c.whatsapp, t('wa_message'))
  const year = new Date().getFullYear()
  return (
    <footer className="footer">
      <Link to="/contact" className="footer__cta" data-cursor={t('write')}>
        <span className="footer__cta-label">{settings.labels.contact}</span>
        <span className="footer__cta-text">{c.title}</span>
        <span className="footer__cta-arrow">→</span>
      </Link>

      <div className="cartouche">
        <div className="cartouche__cell cartouche__cell--brand">
          <span className="cartouche__k">{t('k_firm')}</span>
          {(settings.logo_full_url || settings.logo_url)
            ? <img className={`cartouche__logo ${settings.logo_full_url ? 'cartouche__logo--full' : ''}`} src={settings.logo_full_url || settings.logo_url} alt={settings.company_name} />
            : <span className="cartouche__brand">{settings.company_name}</span>}
          <span className="cartouche__v">{settings.tagline}</span>
        </div>
        <div className="cartouche__cell">
          <span className="cartouche__k">{t('k_contact')}</span>
          {c.email && <a href={`mailto:${c.email}`}>{c.email}</a>}
          {c.phone && <a href={`tel:${c.phone.replace(/\s/g, '')}`}>{c.phone}</a>}
          {wa && <a href={wa} target="_blank" rel="noreferrer">WhatsApp ↗</a>}
        </div>
        <div className="cartouche__cell">
          <span className="cartouche__k">{t('k_address')}</span>
          <span>{c.address}</span>
          <span className="cartouche__v">{settings.coordinates}</span>
        </div>
        <div className="cartouche__cell">
          <span className="cartouche__k">{t('k_social')}</span>
          {socials.length ? socials.map(([k, v]) => <a key={k} href={v} target="_blank" rel="noreferrer">{SOCIAL_LABELS[k] || k} ↗</a>) : <span>—</span>}
        </div>
        <div className="cartouche__cell cartouche__cell--small">
          <span className="cartouche__k">{t('k_time')}</span>
          <span>{settings.city} <Clock timezone={settings.timezone} /></span>
        </div>
        <div className="cartouche__cell cartouche__cell--small">
          <span className="cartouche__k">{t('k_scale')}</span><span>1 : 1</span>
        </div>
        <div className="cartouche__cell cartouche__cell--small">
          <span className="cartouche__k">{t('k_sheet')}</span><span>A-001</span>
        </div>
        <div className="cartouche__cell cartouche__cell--small">
          <span className="cartouche__k">{t('k_rev')}</span><span>© {year}</span>
        </div>
      </div>
    </footer>
  )
}
