import { StrictMode, Suspense, lazy, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, useLocation, Link } from 'react-router-dom'
import { SettingsProvider, useSettings } from './lib/settings'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import Projects from './pages/Projects'
import Project from './pages/Project'
import Studio from './pages/Studio'
import Contact from './pages/Contact'
import Expertise from './pages/Expertise'
import Cursor from './components/Cursor'
import WhatsAppButton from './components/WhatsAppButton'
import { LangProvider, useLang } from './lib/i18n'
import '@fontsource-variable/archivo/wdth.css'
import './styles.css'

const Admin = lazy(() => import('./admin/Admin'))

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function Site() {
  const { settings } = useSettings()
  const { pathname } = useLocation()
  const { t } = useLang()
  if (!settings) return <div className="loader"><span /></div>
  return (
    <>
      <Header />
      <Cursor />
      <div className="page-fade" key={pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projets" element={<Projects />} />
          <Route path="/projets/:slug" element={<Project />} />
          <Route path="/expertise" element={<Expertise />} />
          <Route path="/studio" element={<Studio />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<main className="page wrap"><h1 className="page-title">{t('not_found')}</h1><Link to="/" className="link-line">{t('back_home')}</Link></main>} />
        </Routes>
      </div>
      <Footer />
      <WhatsAppButton />
    </>
  )
}

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <ScrollTop />
      <LangProvider>
      <SettingsProvider>
        <Routes>
          <Route path="/admin/*" element={<Suspense fallback={<div className="loader"><span /></div>}><Admin /></Suspense>} />
          <Route path="/*" element={<Site />} />
        </Routes>
      </SettingsProvider>
      </LangProvider>
    </BrowserRouter>
  )
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
