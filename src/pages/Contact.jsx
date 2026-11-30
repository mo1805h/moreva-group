import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useSettings } from '../lib/settings'
import { useLang } from '../lib/i18n'
import { waLink, WhatsAppIcon } from '../components/WhatsAppButton'

export default function Contact() {
  const { settings } = useSettings()
  const { t } = useLang()
  const c = settings.contact
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })
  const [state, setState] = useState('idle')

  const submit = async (e) => {
    e.preventDefault()
    setState('sending')
    const { error } = await supabase.from('messages').insert(form)
    setState(error ? 'error' : 'sent')
    if (!error) setForm({ name: '', email: '', phone: '', message: '' })
  }
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const wa = waLink(c.whatsapp, t('wa_message'))

  return (
    <main className="page wrap contact">
      <p className="label">{settings.labels.contact}</p>
      <h1 className="page-title contact__title">{c.title}</h1>
      <div className="contact__grid">
        <div className="contact__info">
          {wa && (
            <a className="wa-btn" href={wa} target="_blank" rel="noreferrer">
              <WhatsAppIcon size={20} /><span>{t('wa_cta')}</span><span className="wa-btn__num">{c.whatsapp}</span>
            </a>
          )}
          {c.phone && <div><p className="label">{t('phone')}</p><a href={`tel:${c.phone.replace(/\s/g, '')}`}>{c.phone}</a></div>}
          {c.email && <div><p className="label">{t('email')}</p><a href={`mailto:${c.email}`}>{c.email}</a></div>}
          {c.address && <div><p className="label">{t('address')}</p><p>{c.address}</p></div>}
          {c.hours && <div><p className="label">{t('hours')}</p><p>{c.hours}</p></div>}
        </div>
        <form className="contact__form" onSubmit={submit}>
          <label>{t('f_name')}<input required value={form.name} onChange={set('name')} maxLength={200} autoComplete="name" /></label>
          <label>{t('f_email')}<input required type="email" value={form.email} onChange={set('email')} maxLength={200} autoComplete="email" /></label>
          <label>{t('f_phone')}<input type="tel" value={form.phone} onChange={set('phone')} maxLength={50} autoComplete="tel" /></label>
          <label>{t('f_message')}<textarea required rows={5} value={form.message} onChange={set('message')} maxLength={5000} /></label>
          <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? t('sending') : t('send')}</button>
          {state === 'sent' && <p className="form-note">{t('sent')}</p>}
          {state === 'error' && <p className="form-note form-note--err">{t('send_error')}</p>}
        </form>
      </div>
    </main>
  )
}
