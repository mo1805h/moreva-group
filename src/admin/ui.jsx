import { useRef, useState } from 'react'
import { uploadFile } from '../lib/media'
import Media from '../components/Media'

export function Field({ label, hint, children }) {
  return (
    <label className="a-field">
      <span className="a-field__label">{label}</span>
      {children}
      {hint && <span className="a-field__hint">{hint}</span>}
    </label>
  )
}

export function Text({ label, hint, value, onChange, multiline, rows = 4, ...rest }) {
  return (
    <Field label={label} hint={hint}>
      {multiline
        ? <textarea rows={rows} value={value || ''} onChange={(e) => onChange(e.target.value)} {...rest} />
        : <input value={value || ''} onChange={(e) => onChange(e.target.value)} {...rest} />}
    </Field>
  )
}

export function Toggle({ label, checked, onChange }) {
  return (
    <label className="a-toggle">
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="a-toggle__ui" />
      <span>{label}</span>
    </label>
  )
}

/** Upload a single image/video OR paste a URL (YouTube / Vimeo / direct link) */
export function MediaPicker({ label, hint, url, type, onChange, folder = 'site', accept = 'image/*,video/*' }) {
  const input = useRef(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const pick = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true); setErr('')
    try {
      const r = await uploadFile(file, folder)
      onChange(r.url, r.type)
    } catch (ex) { setErr(ex.message) }
    setBusy(false)
    e.target.value = ''
  }
  return (
    <div className="a-field">
      <span className="a-field__label">{label}</span>
      <div className="a-picker">
        <div className="a-picker__preview">{url ? <Media url={url} type={type} autoPlay /> : <span>Aucun média</span>}</div>
        <div className="a-picker__actions">
          <button type="button" className="a-btn" onClick={() => input.current.click()} disabled={busy}>
            {busy ? 'Envoi en cours…' : 'Téléverser un fichier'}
          </button>
          <input ref={input} type="file" accept={accept} hidden onChange={pick} />
          <input
            className="a-picker__url"
            placeholder="…ou coller un lien (image, YouTube, Vimeo)"
            value={url || ''}
            onChange={(e) => onChange(e.target.value, /\.(mp4|webm|mov|m4v)(\?|$)/i.test(e.target.value) ? 'video' : 'image')}
          />
          {url && <button type="button" className="a-link" onClick={() => onChange('', 'image')}>Retirer</button>}
          {err && <span className="a-err">{err}</span>}
        </div>
      </div>
      {hint && <span className="a-field__hint">{hint}</span>}
    </div>
  )
}

export function ListEditor({ label, items, onChange, fields, addLabel = 'Ajouter', empty }) {
  const list = items || []
  const update = (i, k, v) => onChange(list.map((it, j) => (j === i ? { ...it, [k]: v } : it)))
  const move = (i, d) => {
    const j = i + d
    if (j < 0 || j >= list.length) return
    const copy = [...list];[copy[i], copy[j]] = [copy[j], copy[i]]
    onChange(copy)
  }
  return (
    <div className="a-field">
      <span className="a-field__label">{label}</span>
      <div className="a-list">
        {list.map((it, i) => (
          <div className="a-list__row" key={i}>
            <div className="a-list__fields">
              {fields.map((f) => (
                f.multiline
                  ? <textarea key={f.key} rows={2} placeholder={f.label} value={it[f.key] || ''} onChange={(e) => update(i, f.key, e.target.value)} />
                  : <input key={f.key} placeholder={f.label} value={it[f.key] || ''} onChange={(e) => update(i, f.key, e.target.value)} />
              ))}
            </div>
            <div className="a-list__tools">
              <button type="button" onClick={() => move(i, -1)} title="Monter">↑</button>
              <button type="button" onClick={() => move(i, 1)} title="Descendre">↓</button>
              <button type="button" onClick={() => onChange(list.filter((_, j) => j !== i))} title="Supprimer">✕</button>
            </div>
          </div>
        ))}
        {list.length === 0 && empty && <p className="a-muted">{empty}</p>}
        <button type="button" className="a-btn a-btn--ghost" onClick={() => onChange([...list, Object.fromEntries(fields.map((f) => [f.key, '']))])}>+ {addLabel}</button>
      </div>
    </div>
  )
}
