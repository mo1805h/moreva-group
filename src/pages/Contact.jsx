import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useSettings } from '../lib/settings'

export default function Contact() {
  const { settings } = useSettings()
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
  const wa = c.whatsapp ? `https://wa.me/${c.whatsapp.replace(/[^\d]/g, '')}` : null

  return (
    <main className="page wrap contact">
      <p className="label">{settings.labels.contact}</p>
      <h1 className="page-title contact__title">{c.title}</h1>
      <div className="contact__grid">
        <div className="contact__info">
          {c.email && <div><p className="label">E-mail</p><a href={`mailto:${c.email}`}>{c.email}</a></div>}
          {c.phone && <div><p className="label">Téléphone</p><a href={`tel:${c.phone.replace(/\s/g, '')}`}>{c.phone}</a></div>}
          {wa && <div><p className="label">WhatsApp</p><a href={wa} target="_blank" rel="noreferrer">{c.whatsapp}</a></div>}
          {c.address && <div><p className="label">Adresse</p><p>{c.address}</p></div>}
          {c.hours && <div><p className="label">Horaires</p><p>{c.hours}</p></div>}
        </div>
        <form className="contact__form" onSubmit={submit}>
          <label>Nom<input required value={form.name} onChange={set('name')} maxLength={200} /></label>
          <label>E-mail<input required type="email" value={form.email} onChange={set('email')} maxLength={200} /></label>
          <label>Téléphone<input value={form.phone} onChange={set('phone')} maxLength={50} /></label>
          <label>Votre projet<textarea required rows={5} value={form.message} onChange={set('message')} maxLength={5000} /></label>
          <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? 'Envoi…' : 'Envoyer →'}</button>
          {state === 'sent' && <p className="form-note">Merci, votre message a bien été envoyé.</p>}
          {state === 'error' && <p className="form-note form-note--err">Une erreur est survenue. Réessayez ou écrivez-nous par e-mail.</p>}
        </form>
      </div>
    </main>
  )
}
