import { useSettings } from '../lib/settings'
import Media from '../components/Media'
import Reveal from '../components/Reveal'
import { useLang } from '../lib/i18n'

export default function Studio() {
  const { settings } = useSettings()
  const { t } = useLang()
  const s = settings.studio
  const team = (settings.team || []).filter((m) => m.name)
  const paras = (s.text || '').split(/\n{2,}/)
  return (
    <main className="page studio-page">
      <div className="wrap">
        <p className="label">{settings.company_name}</p>
        <h1 className="page-title">{s.title}</h1>
      </div>
      {s.image_url && <div className="studio__img"><Media url={s.image_url} autoPlay alt={s.title} /></div>}
      <section className="studio wrap">
        <p className="label">{t('the_office')}</p>
        <div className="studio__text">
          {paras[0] && <Reveal as="p" className="studio__lead">{paras[0]}</Reveal>}
          {paras.slice(1).map((t, i) => <Reveal as="p" key={i}>{t}</Reveal>)}
        </div>
      </section>

      {s.stats?.length > 0 && (
        <section className="home-figures wrap">
          {s.stats.map((st, i) => (
            <Reveal key={i} className="figure" delay={i * 90}>
              <span className="figure__value">{st.value}</span>
              <span className="figure__label">{st.label}</span>
            </Reveal>
          ))}
        </section>
      )}

      {team.length > 0 && (
        <section className="team wrap">
          <p className="label">{t('team')}</p>
          <div className="team__grid">
            {team.map((m, i) => (
              <Reveal key={i} className="member" delay={i * 70}>
                <div className="member__img">{m.photo_url ? <Media url={m.photo_url} alt={m.name} /> : <span>{m.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>}</div>
                <p className="member__name">{m.name}</p>
                <p className="member__role">{m.role}</p>
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
