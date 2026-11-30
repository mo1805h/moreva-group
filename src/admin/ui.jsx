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

/** Small square upload slot used inside list rows (team photos, service images) */
export function MiniUpload({ url, onChange, folder = 'site', label = 'Photo' }) {
  const input = useRef(null)
  const [busy, setBusy] = useState(false)
  const pick = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    try { const r = await uploadFile(file, folder); onChange(r.url) } catch (ex) { alert(ex.message) }
    setBusy(false)
    e.target.value = ''
  }
  return (
    <div className="a-mini">
      <button type="button" className="a-mini__thumb" onClick={() => input.current.click()} title={`Téléverser — ${label}`}>
        {url ? <img src={url} alt="" /> : <span>{busy ? '…' : `+ ${label}`}</span>}
      </button>
      <input ref={input} type="file" accept="image/*" hidden onChange={pick} />
      {url && <button type="button" className="a-link" onClick={() => onChange('')}>Retirer</button>}
    </div>
  )
}

/**
 * Editable list of objects.
 * fields: [{ key, label, multiline?, type?: 'image' }]
 * fixed: true → no add / remove / reorder (used for translations, which follow the French list)
 * placeholders: optional array of objects whose values are shown as placeholders (French text while editing English)
 */
export function ListEditor({ label, hint, items, onChange, fields, addLabel = 'Ajouter', empty, fixed = false, placeholders, folder = 'site' }) {
  const list = items || []
  const update = (i, k, v) => onChange(list.map((it, j) => (j === i ? { ...it, [k]: v } : it)))
  const move = (i, d) => {
    const j = i + d
    if (j < 0 || j >= list.length) return
    const copy = [...list];[copy[i], copy[j]] = [copy[j], copy[i]]
    onChange(copy)
  }
  const ph = (i, f) => placeholders?.[i]?.[f.key] || f.label
  return (
    <div className="a-field">
      <span className="a-field__label">{label}</span>
      <div className="a-list">
        {list.map((it, i) => (
          <div className="a-list__row" key={i}>
            {fields.filter((f) => f.type === 'image').map((f) => (
              <MiniUpload key={f.key} url={it[f.key]} label={f.label} folder={folder} onChange={(v) => update(i, f.key, v)} />
            ))}
            <div className="a-list__fields">
              {fields.filter((f) => f.type !== 'image').map((f) => (
                f.multiline
                  ? <textarea key={f.key} rows={2} placeholder={ph(i, f)} value={it[f.key] || ''} onChange={(e) => update(i, f.key, e.target.value)} />
                  : <input key={f.key} placeholder={ph(i, f)} value={it[f.key] || ''} onChange={(e) => update(i, f.key, e.target.value)} />
              ))}
            </div>
            {!fixed && (
              <div className="a-list__tools">
                <button type="button" onClick={() => move(i, -1)} title="Monter">↑</button>
                <button type="button" onClick={() => move(i, 1)} title="Descendre">↓</button>
                <button type="button" onClick={() => onChange(list.filter((_, j) => j !== i))} title="Supprimer">✕</button>
              </div>
            )}
          </div>
        ))}
        {list.length === 0 && empty && <p className="a-muted">{empty}</p>}
        {!fixed && <button type="button" className="a-btn a-btn--ghost" onClick={() => onChange([...list, Object.fromEntries(fields.map((f) => [f.key, '']))])}>+ {addLabel}</button>}
      </div>
      {hint && <span className="a-field__hint">{hint}</span>}
    </div>
  )
}
