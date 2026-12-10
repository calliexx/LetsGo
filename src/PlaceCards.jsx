import { ArrowUpRight, Bookmark, MapPin } from 'lucide-react'
import { iconFor } from './MapPanel'
import { readSource } from './places'

export function Category({ category }) {
  const Icon = iconFor[category] || MapPin
  return <span className={'category-chip category-' + category.toLowerCase()}><Icon size={13} /> {category}</span>
}

export function PlacePhoto({ place }) {
  const Icon = iconFor[place.category] || MapPin
  return (
    <div className={'place-photo photo-' + place.category.toLowerCase()} aria-hidden="true">
      {place.photo != null ? (
        <img src="/field-notes.webp" alt="" style={{ left: -(place.photo * 100) + '%' }} draggable="false" />
      ) : <Icon size={36} strokeWidth={1.25} />}
    </div>
  )
}

export function PlaceCard({ place, selected, onOpen }) {
  return (
    <article className={'place-card' + (selected ? ' place-highlight' : '')}>
      <button type="button" className="place-open" aria-label={'View ' + place.name} onClick={() => onOpen(place)}>
        <PlacePhoto place={place} />
        <div className="place-content">
          <Category category={place.category} />
          <h3>{place.name}</h3>
          <p><MapPin size={14} />{place.address || 'Location to be confirmed'}</p>
          <span className="place-arrow"><ArrowUpRight size={18} /></span>
        </div>
      </button>
    </article>
  )
}

export function EmptyPlaces({ searching, onAdd }) {
  return (
    <div className="empty-state">
      <Bookmark size={26} strokeWidth={1.5} />
      <h3>{searching ? 'No matching places' : 'A little room for discovery'}</h3>
      <p>{searching ? 'Try another search or category.' : 'Save somewhere you’d like to visit and it’ll be here when you need it.'}</p>
      {!searching && <button type="button" className="button primary" onClick={onAdd}>Save a place</button>}
    </div>
  )
}

export function SourceLink({ source }) {
  const url = source && readSource(source)
  if (!url) return null
  return <a href={url} target="_blank" rel="noreferrer" className="text-button">Open original link <ArrowUpRight size={15} /></a>
}
