import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Bookmark, Check, Link2, LoaderCircle, MapPin, PenLine, TextQuote, Trash2, X } from 'lucide-react'
import { categories, readSource } from './places'
import { hasCoordinates } from './ranking'
import { importConfigured, importVenue } from './services'
import { Category, PlacePhoto, SourceLink } from './PlaceCards'

export function Dialog({ title, subtitle, eyebrow, onClose, children, className = '' }) {
  const dialog = useRef(null)
  useEffect(() => {
    const node = dialog.current
    node.showModal()
    return () => node.close()
  }, [])

  return (
    <dialog
      className={'dialog ' + className} ref={dialog} aria-labelledby="dialog-title"
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onClick={(event) => { if (event.target === dialog.current) onClose() }}
    >
      <div className="dialog-inner">
        <header className="dialog-header">
          <div>
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            <h2 id="dialog-title">{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" aria-label="Close dialog" className="icon-button close-dialog" onClick={onClose}><X size={21} /></button>
        </header>
        {children}
      </div>
    </dialog>
  )
}

const methods = [
  { id: 'manual', label: 'Manual entry', icon: PenLine },
  { id: 'link', label: 'TikTok link', icon: Link2 },
  { id: 'caption', label: 'Paste caption', icon: TextQuote },
]

function fullTikTok(value) {
  const parsed = readSource(value)
  if (!parsed) return ''
  const url = new URL(parsed)
  if (url.protocol !== 'https:' || url.port || !['tiktok.com', 'www.tiktok.com'].includes(url.hostname)
    || !/^\/@[a-z0-9_.-]+\/(?:video|photo)\/\d+\/?$/i.test(url.pathname)) return ''
  return 'https://www.tiktok.com' + url.pathname.replace(/\/$/, '')
}

export function SaveDialog({ isDemo, onClose, onSave }) {
  const [method, setMethod] = useState('manual')
  const [values, setValues] = useState({ name: '', category: 'Food', address: '', sourceUrl: '', note: '', latitude: '', longitude: '' })
  const [caption, setCaption] = useState('')
  const [candidate, setCandidate] = useState(null)
  const [suggestions, setSuggestions] = useState([])
  const [showCoordinates, setShowCoordinates] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const pending = useRef(null)
  const saveId = useRef(crypto.randomUUID())
  const aiAvailable = !isDemo && importConfigured

  useEffect(() => () => pending.current?.abort(), [])

  function update(event) {
    if (event.target.name === 'sourceUrl' && method !== 'manual') {
      pending.current?.abort()
      setBusy(false)
      setSuggestions([])
    }
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
    setConfirmed(false)
    setError('')
  }

  function changeMethod(next) {
    pending.current?.abort()
    setMethod(next)
    setBusy(false)
    setError('')
    setSuggestions([])
  }

  async function find(event) {
    event.preventDefault()
    const source = fullTikTok(values.sourceUrl)
    if (method === 'link' && !source) return setError('Paste the full link to a public TikTok video or photo post.')
    if (method === 'caption' && !caption.trim()) return setError('Paste the caption you want to check.')
    if (!aiAvailable) return setError('AI import is unavailable in this mode. You can keep your link and enter the place manually.')
    setBusy(true)
    setError('')
    setSuggestions([])
    const controller = new AbortController()
    pending.current = controller
    try {
      const result = await importVenue({ url: source || undefined, caption: method === 'caption' ? caption.trim() : undefined }, controller.signal)
      if (!controller.signal.aborted) {
        setSuggestions(result.candidates ?? [])
        if (!result.candidates?.length) setError(result.message || 'No venue could be confirmed. Try a caption or enter the place manually.')
        if (source) setValues((current) => ({ ...current, sourceUrl: source }))
      }
    } catch (issue) {
      if (!controller.signal.aborted) setError(issue.message)
    } finally {
      if (pending.current === controller) {
        pending.current = null
        setBusy(false)
      }
    }
  }

  function useSuggestion(suggestion) {
    setCandidate(suggestion)
    setConfirmed(false)
    setValues((current) => ({
      ...current, name: suggestion.place_name, address: suggestion.location_hint ?? '',
      category: categories.includes(suggestion.category) ? suggestion.category : 'Other',
    }))
    changeMethod('manual')
  }

  async function save(event) {
    event.preventDefault()
    if (saving) return
    setError('')
    const sourceUrl = values.sourceUrl ? readSource(values.sourceUrl) : ''
    if (values.sourceUrl && !sourceUrl) return setError('Enter a complete web address for the source or leave it blank.')
    const bothBlank = values.latitude.trim() === '' && values.longitude.trim() === ''
    const point = {
      latitude: values.latitude.trim() ? Number(values.latitude) : null,
      longitude: values.longitude.trim() ? Number(values.longitude) : null,
    }
    if (!bothBlank && !hasCoordinates(point)) return setError('Enter both coordinates within the valid latitude and longitude ranges.')
    if (!values.name.trim() || !values.address.trim()) return setError('Enter the place name and confirm its neighbourhood or address.')
    if (!confirmed) return setError('Confirm the place name and location before saving.')
    setSaving(true)
    try {
      await onSave({
        id: saveId.current, name: values.name.trim(), category: values.category, address: values.address.trim(),
        sourceUrl, note: values.note.trim(), ...point,
      })
    } catch (issue) {
      setError(issue.message || 'The place could not be saved. Please try again.')
      setSaving(false)
    }
  }

  const manual = method === 'manual'
  return (
    <Dialog title="Found somewhere cool?" subtitle="Save a spot for the next time someone says let’s go." eyebrow="SAVE A PLACE" onClose={() => { if (!saving) onClose() }}>
      <div className="method-switch" role="group" aria-label="How to add a place">
        {methods.map(({ id, label, icon: Icon }) => (
          <button type="button" key={id} className={method === id ? 'active' : ''} aria-pressed={method === id} onClick={() => changeMethod(id)} disabled={saving}><Icon size={16} /> {label}</button>
        ))}
      </div>
      {!manual ? (
        <form className="field-stack" onSubmit={find}>
          {method === 'link' ? (
            <label>TikTok link<input type="url" name="sourceUrl" placeholder="https://www.tiktok.com/@…/video/…" value={values.sourceUrl} onChange={update} required /></label>
          ) : (
            <label>Post caption<textarea placeholder="Paste the part that mentions a place" value={caption} onChange={(event) => {
              pending.current?.abort()
              setBusy(false)
              setSuggestions([])
              setError('')
              setCaption(event.target.value)
            }} required maxLength={2500} rows={4} /></label>
          )}
          <p className="helper-text">{aiAvailable ? 'Gemini will process the link or caption to suggest places for you to confirm.' : 'You can enter a place manually while AI import is unavailable.'}</p>
          {error && <p className="form-error" role="alert">{error}</p>}
          {suggestions.length > 0 && (
            <div className="candidate-list">
              <p>Choose a place to review.</p>
              {suggestions.map((item, index) => (
                <button type="button" className="candidate" key={item.place_name + index} onClick={() => useSuggestion(item)}>
                  <span><strong>{item.place_name}</strong><small>{[item.branch, item.location_hint, item.evidence].filter(Boolean).join(' · ')}</small></span><ArrowRight size={18} />
                </button>
              ))}
            </div>
          )}
          <div className="dialog-actions">
            <button type="button" className="button secondary" onClick={() => changeMethod('manual')}>Enter manually</button>
            {busy
              ? <button type="button" className="button primary" onClick={() => { pending.current?.abort(); setBusy(false) }}><LoaderCircle size={17} className="spinner" /> Cancel lookup</button>
              : <button type="submit" className="button primary">Find this place <ArrowRight size={17} /></button>}
          </div>
        </form>
      ) : (
        <form className="field-stack" onSubmit={save}>
          {candidate && <p className="helper-text candidate-evidence"><TextQuote size={15} /> {candidate.evidence || 'Confirm the venue and branch before saving.'}</p>}
          <div className="field-row">
            <label>Place name<input name="name" placeholder="e.g. Olive & Twine" value={values.name} onChange={update} maxLength={120} required /></label>
            <label>Category<select name="category" value={values.category} onChange={update}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
          </div>
          <label>Neighbourhood or address<input name="address" placeholder="e.g. Tiong Bahru" value={values.address} onChange={update} maxLength={240} required /></label>
          <label>Source link <span className="optional">optional</span><input type="url" name="sourceUrl" placeholder="https://…" value={values.sourceUrl} onChange={update} maxLength={1000} /></label>
          <label>Note <span className="optional">optional</span><textarea name="note" placeholder="What made you want to go?" value={values.note} onChange={update} rows={2} maxLength={600} /></label>
          <button type="button" className="text-button coordinates-toggle" aria-expanded={showCoordinates} onClick={() => setShowCoordinates((open) => !open)}><MapPin size={16} /> {showCoordinates ? 'Hide coordinates' : 'Add map coordinates'}</button>
          {showCoordinates && (
            <div className="field-row even">
              <label>Latitude<input type="number" name="latitude" inputMode="decimal" min="-90" max="90" step="any" placeholder="1.298" value={values.latitude} onChange={update} /></label>
              <label>Longitude<input type="number" name="longitude" inputMode="decimal" min="-180" max="180" step="any" placeholder="103.819" value={values.longitude} onChange={update} /></label>
            </div>
          )}
          <label className="check-field"><input type="checkbox" checked={confirmed} onChange={(event) => { setConfirmed(event.target.checked); setError('') }} /> I’ve checked the name and location.</label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="dialog-actions">
            <button type="button" className="button secondary" disabled={saving} onClick={onClose}>Cancel</button>
            <button type="submit" className="button primary" disabled={saving}>{saving ? <LoaderCircle size={17} className="spinner" /> : <Bookmark size={16} />} {saving ? 'Saving…' : 'Save place'}</button>
          </div>
        </form>
      )}
    </Dialog>
  )
}

export function PlaceDialog({ place, onClose, onRemove }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(false)
  async function remove() {
    setBusy(true)
    setError('')
    try {
      await onRemove(place)
    } catch (issue) {
      setError(issue.message || 'This place could not be removed.')
      setBusy(false)
    }
  }

  return (
    <Dialog title={place.name} subtitle={place.address} onClose={() => { if (!busy) onClose() }}>
      <div className="detail-content">
        <PlacePhoto place={place} />
        <Category category={place.category} />
        {place.note && <p>{place.note}</p>}
        <SourceLink source={place.sourceUrl} />
        {error && <p className="form-error" role="alert">{error}</p>}
        {confirming && <p className="helper-text">Remove this place from your collection?</p>}
        <div className="dialog-actions">
          <button type="button" className="button secondary" onClick={onClose} disabled={busy}>Done</button>
          <button type="button" className="button danger" disabled={busy} onClick={confirming ? remove : () => setConfirming(true)}>
            {busy ? <LoaderCircle size={16} className="spinner" /> : confirming ? <Check size={16} /> : <Trash2 size={16} />}
            {confirming ? 'Confirm removal' : 'Remove place'}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
