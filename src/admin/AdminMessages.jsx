import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function AdminMessages({ onRead }) {
  const [list, setList] = useState(null)
  const load = () => supabase.from('messages').select('*').order('created_at', { ascending: false }).then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])

  const markRead = async (m) => {
    if (m.read) return
    await supabase.from('messages').update({ read: true }).eq('id', m.id)
    setList(list.map((x) => (x.id === m.id ? { ...x, read: true } : x)))
    onRead?.()
  }
  const remove = async (m) => {
    if (!confirm('Supprimer définitivement ce message ?')) return
    await supabase.from('messages').delete().eq('id', m.id)
    load()
  }

  return (
    <div>
      <div className="a-head"><div><h1>Messages</h1><p className="a-muted">Demandes envoyées depuis la page Contact.</p></div></div>
      {list === null ? <p className="a-muted">Chargement…</p> : list.length === 0 ? <p className="a-muted">Aucun message pour le moment.</p> : (
        <div className="a-msgs">
          {list.map((m) => (
            <details key={m.id} className={`a-msg ${m.read ? '' : 'unread'}`} onToggle={(e) => e.currentTarget.open && markRead(m)}>
              <summary>
                <strong>{m.name}</strong>
                <span className="a-muted">{m.email}</span>
                <span className="a-muted">{new Date(m.created_at).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })}</span>
              </summary>
              <p className="a-msg__body">{m.message}</p>
              <div className="a-row">
                <a className="a-btn a-btn--primary" href={`mailto:${m.email}?subject=${encodeURIComponent('Votre projet')}`}>Répondre par e-mail</a>
                {m.phone && <a className="a-btn" href={`tel:${m.phone}`}>{m.phone}</a>}
                <button className="a-btn a-btn--danger" onClick={() => remove(m)}>Supprimer</button>
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  )
}
