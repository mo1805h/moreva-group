import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useSettings } from '../lib/settings'
import Clock from './Clock'
import LangSwitch from './LangSwitch'

export default function Header() {
  const { settings } = useSettings()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)

  // Header is transparent over full-screen imagery (home, project heroes) until scrolled past it
  const overImage = (pathname === '/' || /^\/projets\/.+/.test(pathname)) && !solid && !open

  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    const on = () => {
      const limit = pathname === '/' ? document.querySelector('.slides')?.offsetHeight - window.innerHeight * 0.5 || window.innerHeight : window.innerHeight * 0.8
      setSolid(window.scrollY > limit)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [pathname])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' }, [open])

  const l = settings.labels
  const links = [['/projets', l.projects], ['/expertise', l.expertise || 'Expertise'], ['/studio', l.studio], ['/contact', l.contact]]
  return (
    <header className={`header ${overImage ? 'header--light' : ''} ${open ? 'header--open' : ''}`}>
      <Link to="/" className="logo" aria-label={settings.company_name}>
        {settings.logo_url ? <img src={settings.logo_url} alt={settings.company_name} /> : settings.company_name}
      </Link>
      <div className="header__meta">
        <span>{settings.city}</span>
        <Clock timezone={settings.timezone} />
      </div>
      <div className="header__right">
        <nav className="nav">
          {links.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
        </nav>
        <LangSwitch />
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu"><span /><span /></button>
      </div>
      <div className="menu-overlay">
        <nav>
          {links.map(([to, label], i) => (
            <NavLink key={to} to={to} style={{ transitionDelay: `${120 + i * 60}ms` }}>
              <small>{String(i + 1).padStart(2, '0')}</small>{label}
            </NavLink>
          ))}
        </nav>
        <div className="menu-overlay__foot">
          <span>{settings.contact.email}</span>
          <span>{settings.city} · <Clock timezone={settings.timezone} /></span>
        </div>
      </div>
    </header>
  )
}
