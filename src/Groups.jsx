import { useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Bookmark, Crosshair, MapPin, Plus, Route, Settings2, Trash2, Users } from 'lucide-react'
import { Dialog } from './Dialogs'
import MapPanel from './MapPanel'
import { Category } from './PlaceCards'
import { demoMembers, origins } from './places'
import { hasCoordinates, midpoint, rankingModes, rankPlaces } from './ranking'

export const demoOuting = { name: 'Weekend kakis', members: demoMembers, selectedIds: null, sample: true }
export const emptyOuting = { name: '', members: [], selectedIds: null, sample: false }

const descriptions = {
  fairest: 'Keeps the longest journey as short as possible.',
  nearest: 'Keeps the group’s average distance as short as possible.',
  'most-saved': 'Puts places shared by more people first.',
}
const distance = new Intl.NumberFormat('en-SG', { maximumFractionDigits: 1 })

function countLabel(count, singular, plural = singular + 's') {
  return count + ' ' + (count === 1 ? singular : plural)
}

function Avatars({ members }) {
  return (
    <div className="avatar-stack" aria-label={members.map((member) => member.name).join(', ')}>
      {members.slice(0, 5).map((member) => (
        <span aria-hidden="true" className={'avatar avatar-' + (member.color || 'blue')} key={member.id}>{member.name.slice(0, 1).toUpperCase()}</span>
      ))}
      {members.length > 5 && <span className="avatar avatar-blue">+{members.length - 5}</span>}
    </div>
  )
}

export function GroupList({ outing, isDemo, places, onOpen, onCreate }) {
  const cards = [isDemo && demoOuting, outing && !outing.sample && outing].filter(Boolean)
  return (
    <>
      <div className="page-heading">
        <div><h1>Better together.</h1><p>Bring a few people and places into the same plan.</p></div>
        <button className="button primary hero-action" type="button" onClick={onCreate}><Plus size={19} /> Create outing</button>
      </div>
      <div className="group-cards">
        {cards.map((group) => {
          const count = places.filter((place) => group.selectedIds === null || group.selectedIds.includes(place.id)).length
          return (
            <article className="group-card" key={group.sample ? 'sample' : 'custom'}>
              <div className="group-card-icon"><Users size={27} strokeWidth={1.5} /></div>
              <div className="group-card-content">
                {group.sample && <span className="eyebrow">SAMPLE OUTING</span>}
                <h2>{group.name}</h2>
                <p>{countLabel(group.members.length, 'person', 'people')} · {countLabel(count, 'place')}</p>
              </div>
              <Avatars members={group.members} />
              <button className="text-button" type="button" aria-label={'Open ' + group.name} onClick={() => onOpen(group)}>Open outing <ArrowRight size={17} /></button>
            </article>
          )
        })}
      </div>
      {!cards.length && <div className="empty-state"><Users size={26} /><h2>Plan your first outing</h2><p>Choose saved places and add starting points for your group.</p><button type="button" className="button primary" onClick={onCreate}>Create outing</button></div>}
    </>
  )
}

export function GroupPlanner({ outing, places, isDemo, onBack, onEdit }) {
  const [mode, setMode] = useState('fairest')
  const [selected, setSelected] = useState(null)
  const list = useRef(null)
  const options = useMemo(() => places
    .filter((place) => outing.selectedIds === null || outing.selectedIds.includes(place.id))
    .map((place) => outing.sample ? place : { ...place, sharedBy: [] }), [outing, places])
  const { ranked, unranked } = rankPlaces(options, outing.members, mode)
  const best = ranked[0]?.id
  const current = ranked.some((place) => place.id === selected) ? selected : best
  const centre = midpoint(outing.members)
  return (
    <div className="outing">
      <button type="button" className="text-button back-button" onClick={onBack}><ArrowLeft size={17} /> Groups</button>
      <div className="page-heading outing-heading">
        <div>
          <div className="outing-name"><h1>{outing.name}</h1>{outing.sample && <span className="status-tag">Sample outing</span>}</div>
          <div className="outing-people"><Avatars members={outing.members} /><span>{countLabel(outing.members.length, 'person', 'people')} · {countLabel(options.length, 'place')}</span></div>
        </div>
        <button className="button secondary" type="button" onClick={onEdit}><Settings2 size={17} /> {outing.sample ? 'Customize outing' : 'Edit outing'}</button>
      </div>
      <div className="outing-layout">
        <div className="outing-map">
          <MapPanel
            places={options} members={outing.members} centre={centre} bestId={best} selectedId={current}
            onSelect={(id) => {
              if (!ranked.some((place) => place.id === id)) return
              setSelected(id)
              const card = Array.from(list.current?.querySelectorAll('[data-place]') ?? []).find((item) => item.dataset.place === id)
              card?.scrollIntoView({ block: 'nearest', behavior: 'auto' })
            }}
            isDemo={isDemo}
            footer={<div className="map-legend"><span><i className="legend-dot members-dot" /> Starting points</span><span><i className="legend-dot venues-dot" /> Saved places</span><span><Crosshair size={14} /> Midpoint</span></div>}
          />
          {outing.members.length > 0 && <section className="starts"><h2>Starting points</h2><div>{outing.members.map((member) => <span key={member.id}><strong>{member.name}</strong> · {member.label || 'Choose an MRT station'}</span>)}</div></section>}
        </div>
        <section className="ranking-panel">
          <h2>Where shall we go?</h2>
          <div className="ranking-tabs" role="group" aria-label="Rank places by">
            {rankingModes.map((option) => (
              <button type="button" key={option.id} aria-pressed={mode === option.id} className={mode === option.id ? 'active' : ''} onClick={() => { setMode(option.id); setSelected(null) }}>{option.label}</button>
            ))}
          </div>
          <p className="ranking-hint">{mode === 'most-saved' && !outing.sample ? 'This outing has no shared saves yet. Ties use the longest distance.' : descriptions[mode]} <span>Distances are straight-line.</span></p>
          <div className="ranked-list" ref={list} aria-live="polite">
            {ranked.map((place, index) => (
              <button className={'rank-card' + (current === place.id ? ' rank-selected' : '')} data-place={place.id} type="button" key={place.id} onClick={() => setSelected(place.id)} aria-pressed={current === place.id}>
                <span className="rank-number">{index + 1}</span>
                <span className="rank-info">
                  <strong>{place.name}</strong>
                  <span className="rank-address">{place.address}</span>
                  <span className="rank-metrics"><span><Route size={13} /> {distance.format(place.average)} km avg</span><span>{distance.format(place.maximum)} km max</span><span><Bookmark size={12} /> {place.interested} shared</span></span>
                </span>
                {index === 0 && <span className="best-label">Top pick</span>}
              </button>
            ))}
            {!ranked.length && <p className="ranking-empty">{!centre ? 'Add a starting point to rank places.' : 'Select saved places with map coordinates to rank them.'}</p>}
            {!!unranked.length && !!centre && (
              <div className="unranked"><h3>Needs map coordinates</h3><ul>{unranked.map((place) => <li key={place.id}>{place.name}</li>)}</ul></div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

function newMember() {
  return { id: crypto.randomUUID(), name: '', label: '', color: 'blue', latitude: null, longitude: null }
}

export function OutingDialog({ outing, places, onClose, onSave }) {
  const [name, setName] = useState(outing.name || '')
  const [members, setMembers] = useState(() => outing.members.length ? outing.members : [newMember(), newMember()])
  const [selectedIds, setSelected] = useState(() => new Set(outing.selectedIds ?? places.filter(hasCoordinates).map((place) => place.id)))
  const [error, setError] = useState('')

  function updateMember(id, updates) {
    setMembers((current) => current.map((member) => member.id === id ? { ...member, ...updates } : member))
  }

  function save(event) {
    event.preventDefault()
    const named = members.filter((member) => member.name.trim()).map((member) => ({ ...member, name: member.name.trim() }))
    if (!name.trim()) return setError('Give the outing a name.')
    if (!named.length || !named.every(hasCoordinates) || members.some((member) => member.label && !member.name.trim())) {
      return setError('Add at least one person with a nickname and an MRT starting point.')
    }
    onSave({ name: name.trim(), members: named, selectedIds: [...selectedIds], sample: false })
  }

  return (
    <Dialog title={outing.name ? 'Make it your outing' : 'Plan an outing'} subtitle="Choose public starting points and places from your saves. This plan is local to your session." onClose={onClose}>
      <form className="field-stack" onSubmit={save}>
        <label>Outing name<input value={name} onChange={(event) => setName(event.target.value)} required maxLength={70} placeholder="e.g. Saturday lunch" /></label>
        <fieldset className="form-group">
          <legend>Who’s coming?</legend>
          {members.map((member, index) => (
            <div key={member.id} className="member-fields">
              <input aria-label={'Person ' + (index + 1) + ' nickname'} value={member.name} onChange={(event) => updateMember(member.id, { name: event.target.value })} placeholder="Nickname" maxLength={40} />
              <select aria-label={'Person ' + (index + 1) + ' starting point'} value={member.label} onChange={(event) => updateMember(member.id, origins.find((origin) => origin.label === event.target.value) ?? { label: '', latitude: null, longitude: null })}>
                <option value="">Select MRT</option>
                {origins.map((origin) => <option key={origin.label}>{origin.label}</option>)}
              </select>
              <button type="button" className="icon-button" aria-label={'Remove person ' + (index + 1)} onClick={() => setMembers((current) => current.filter((person) => person.id !== member.id))}><Trash2 size={16} /></button>
            </div>
          ))}
          <button type="button" className="text-button" disabled={members.length >= 12} onClick={() => setMembers((current) => [...current, newMember()])}><Plus size={17} /> Add person</button>
        </fieldset>
        <fieldset className="form-group">
          <legend>Choose saved places</legend>
          {places.length === 0 && <p className="helper-text">Save a place to add it to your outing.</p>}
          <div className="outing-options">
            {places.map((place) => (
              <label key={place.id} className="check-field">
                <input type="checkbox" checked={selectedIds.has(place.id)} onChange={(event) => setSelected((previous) => {
                  const next = new Set(previous)
                  if (event.target.checked) next.add(place.id)
                  else next.delete(place.id)
                  return next
                })} />
                <span>{place.name}{!hasCoordinates(place) && <small> · needs map coordinates</small>}</span><Category category={place.category} />
              </label>
            ))}
          </div>
        </fieldset>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button type="button" className="button secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="button primary"><MapPin size={16} /> View plan</button>
        </div>
      </form>
    </Dialog>
  )
}
