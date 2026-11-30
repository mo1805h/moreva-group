import { useLang, LANGS } from '../lib/i18n'

export default function LangSwitch({ className = '' }) {
  const { lang, setLang } = useLang()
  return (
    <div className={`lang ${className}`} role="group" aria-label="Language">
      {LANGS.map((l, i) => (
        <span key={l}>
          {i > 0 && <span className="lang__sep">/</span>}
          <button className={lang === l ? 'on' : ''} onClick={() => setLang(l)} aria-pressed={lang === l}>{l.toUpperCase()}</button>
        </span>
      ))}
    </div>
  )
}
