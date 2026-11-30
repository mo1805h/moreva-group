import { useEffect, useState } from 'react'
import { NavLink, Route, Routes, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useSettings } from '../lib/settings'
import AdminProjects from './AdminProjects'
import ProjectEditor from './ProjectEditor'
import AdminSettings from './AdminSettings'
import AdminMessages from './AdminMessages'
import './admin.css'

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

function Login({ firstSetup }) {
  const [mode, setMode] = useState(firstSetup ? 'signup' : 'login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setMsg('')
    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}${BASE}/admin` } })
      if (error) setMsg(error.message)
      else if (!data.session) setMsg('Compte créé. Ouvre l’e-mail de confirmation que tu viens de recevoir, puis reviens te connecter ici.')
    } else if (mode === 'reset') {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}${BASE}/admin` })
      setMsg(error ? error.message : 'Un lien pour changer ton mot de passe a été envoyé par e-mail.')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMsg(error.message === 'Invalid login credentials' ? 'E-mail ou mot de passe incorrect.' : error.message)
    }
    setBusy(false)
  }

  return (
    <div className="a-login">
      <form onSubmit={submit} className="a-login__box">
        <p className="a-login__brand">Admin</p>
        <h1>{mode === 'signup' ? 'Créer le compte administrateur' : mode === 'reset' ? 'Mot de passe oublié' : 'Connexion'}</h1>
        {mode === 'signup' && <p className="a-muted">Réservé à l’adresse e-mail autorisée. Ton compte est activé immédiatement, sans e-mail de confirmation.</p>}
        <label className="a-field"><span className="a-field__label">E-mail</span><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
        {mode !== 'reset' && (
          <label className="a-field"><span className="a-field__label">Mot de passe</span><input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} /></label>
        )}
        <button className="a-btn a-btn--primary" disabled={busy}>{busy ? '…' : mode === 'signup' ? 'Créer le compte' : mode === 'reset' ? 'Envoyer le lien' : 'Se connecter'}</button>
        {msg && <p className="a-note">{msg}</p>}
        <div className="a-login__links">
          {mode !== 'login' && <button type="button" className="a-link" onClick={() => setMode('login')}>Se connecter</button>}
          {mode === 'login' && <button type="button" className="a-link" onClick={() => setMode('reset')}>Mot de passe oublié ?</button>}
          {firstSetup && mode !== 'signup' && <button type="button" className="a-link" onClick={() => setMode('signup')}>Créer le compte admin</button>}
        </div>
      </form>
    </div>
  )
}

function NewPassword() {
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    const { error } = await supabase.auth.updateUser({ password })
    setMsg(error ? error.message : 'Mot de passe mis à jour.')
    if (!error) setTimeout(() => window.location.replace(`${BASE}/admin`), 900)
  }
  return (
    <div className="a-login">
      <form onSubmit={submit} className="a-login__box">
        <h1>Nouveau mot de passe</h1>
        <label className="a-field"><span className="a-field__label">Mot de passe</span><input type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <button className="a-btn a-btn--primary">Enregistrer</button>
        {msg && <p className="a-note">{msg}</p>}
      </form>
    </div>
  )
}

export default function Admin() {
  const { settings } = useSettings()
  const [session, setSession] = useState(undefined)
  const [isAdmin, setIsAdmin] = useState(null)
  const [adminExists, setAdminExists] = useState(true)
  const [recovery, setRecovery] = useState(false)
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
      setSession(s)
    })
    supabase.rpc('admin_exists').then(({ data }) => setAdminExists(!!data))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) { setIsAdmin(null); return }
    supabase.rpc('is_admin').then(({ data }) => setIsAdmin(!!data))
    supabase.from('messages').select('id', { count: 'exact', head: true }).eq('read', false).then(({ count }) => setUnread(count || 0))
  }, [session])

  if (session === undefined) return <div className="loader"><span /></div>
  if (recovery) return <NewPassword />
  if (!session) return <Login key={String(adminExists)} firstSetup={!adminExists} />
  if (isAdmin === null) return <div className="loader"><span /></div>
  if (!isAdmin) {
    return (
      <div className="a-login"><div className="a-login__box">
        <h1>Accès refusé</h1>
        <p className="a-muted">Ce compte ({session.user.email}) n’est pas administrateur.</p>
        <button className="a-btn" onClick={() => supabase.auth.signOut()}>Se déconnecter</button>
      </div></div>
    )
  }

  return (
    <div className="a-shell">
      <aside className="a-side">
        <Link to="/admin" className="a-side__brand">{settings?.company_name || 'Admin'}<small>Admin</small></Link>
        <nav>
          <NavLink to="/admin" end>Projets</NavLink>
          <NavLink to="/admin/site">Contenu du site</NavLink>
          <NavLink to="/admin/messages">Messages {unread > 0 && <span className="a-badge">{unread}</span>}</NavLink>
        </nav>
        <div className="a-side__foot">
          <a href={`${BASE}/`} target="_blank" rel="noreferrer">Voir le site ↗</a>
          <span className="a-muted">{session.user.email}</span>
          <button className="a-link" onClick={() => supabase.auth.signOut()}>Se déconnecter</button>
        </div>
      </aside>
      <section className="a-main">
        <Routes>
          <Route index element={<AdminProjects />} />
          <Route path="projets/:id" element={<ProjectEditor />} />
          <Route path="site" element={<AdminSettings />} />
          <Route path="messages" element={<AdminMessages onRead={() => setUnread((n) => Math.max(0, n - 1))} />} />
        </Routes>
      </section>
    </div>
  )
}
