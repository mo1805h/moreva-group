import { Link } from 'react-router-dom'
import { useSettings } from '../lib/settings'
import ServiceList from '../components/ServiceList'
import Reveal from '../components/Reveal'

export default function Expertise() {
  const { settings } = useSettings()
  const e = settings.expertise || {}
  return (
    <main className="page page--dark">
      <div className="wrap">
        <p className="label">{settings.company_name}</p>
        <h1 className="page-title">{settings.labels.expertise || 'Expertise'}</h1>
        {e.intro && <Reveal as="p" className="page-intro">{e.intro}</Reveal>}
        <ServiceList services={settings.services} dark />
        <Reveal className="page-cta">
          <Link to="/contact" className="btn-line btn-line--light">{settings.contact.title || 'Parlons de votre projet'} <span>→</span></Link>
        </Reveal>
      </div>
    </main>
  )
}
