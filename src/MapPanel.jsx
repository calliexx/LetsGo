import { useEffect, useRef, useState } from 'react'
import { Coffee, Compass, Crosshair, Footprints, Layers3, MapPin, Minus, Plus, Search, ShoppingBag, Utensils, X } from 'lucide-react'
import { area } from './places'
import { hasCoordinates } from './ranking'
import { drawGrid, drawSingapore } from './map-art'

export const iconFor = {
  Food: Utensils,
  Cafés: Coffee,
  Shops: ShoppingBag,
  Activities: Footprints,
  Other: MapPin,
}

function inArea(point) {
  return point.longitude >= area.west && point.longitude <= area.east
    && point.latitude >= area.south && point.latitude <= area.north
}

function boundsFor(points) {
  if (points.every(inArea)) return area
  const latitudes = points.map((point) => point.latitude)
  const longitudes = points.map((point) => point.longitude)
  const [south, north] = [Math.min(...latitudes), Math.max(...latitudes)]
  const [west, east] = [Math.min(...longitudes), Math.max(...longitudes)]
  const padX = Math.max(.004, (east - west) * .16)
  const padY = Math.max(.004, (north - south) * .20)
  return { south: south - padY, north: north + padY, west: west - padX, east: east + padX }
}

export default function MapPanel({
  places, members = [], centre, bestId, selectedId, onSelect, query, onQuery, isDemo, footer,
}) {
  const canvas = useRef(null)
  const frame = useRef(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const drag = useRef(null)
  const located = places.filter(hasCoordinates)
  const people = members.filter(hasCoordinates)
  const bounds = boundsFor([...located, ...people])
  const singapore = bounds === area

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height })
    })
    observer.observe(frame.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    let active = true
    const { width, height } = size
    if (!width || !height) return undefined
    const render = () => {
      if (!active) return
      const pixels = window.devicePixelRatio || 1
      const element = canvas.current
      element.width = Math.round(width * pixels)
      element.height = Math.round(height * pixels)
      const context = element.getContext('2d')
      context.setTransform(
        width * pixels * zoom / 1000, 0, 0, height * pixels * zoom / 440,
        pixels * (width * (1 - zoom) / 2 + offset.x), pixels * (height * (1 - zoom) / 2 + offset.y),
      )
      if (singapore) drawSingapore(context, width < 580, (height * 1000) / (width * 440))
      else drawGrid(context)
    }
    render()
    document.fonts.ready.then(render)
    return () => { active = false }
  }, [size, zoom, offset, singapore])

  function position(point) {
    const x = (point.longitude - bounds.west) / (bounds.east - bounds.west)
    const y = (bounds.north - point.latitude) / (bounds.north - bounds.south)
    return {
      left: ((x - .5) * zoom + .5) * size.width + offset.x,
      top: ((y - .5) * zoom + .5) * size.height + offset.y,
    }
  }

  function visible(point) {
    const { left, top } = position(point)
    return left >= 15 && left <= size.width - 15 && top >= 32 && top <= size.height - 13
  }

  function reset() {
    setZoom(1)
    setOffset({ x: 0, y: 0 })
  }

  return (
    <section className="map-panel" aria-label="Places map">
      <div
        className="map-frame" ref={frame}
        onPointerDown={(event) => {
          if (event.target !== canvas.current || event.button !== 0) return
          drag.current = { x: event.clientX - offset.x, y: event.clientY - offset.y }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          if (!drag.current) return
          setOffset({
            x: Math.max(-size.width * .6, Math.min(size.width * .6, event.clientX - drag.current.x)),
            y: Math.max(-size.height * .6, Math.min(size.height * .6, event.clientY - drag.current.y)),
          })
        }}
        onLostPointerCapture={() => { drag.current = null }}
      >
        <canvas ref={canvas} aria-hidden="true" />
        {onQuery && (
          <div className="map-search">
            <Search size={18} aria-hidden="true" />
            <input aria-label="Search saved places" placeholder="Search your places" value={query} onChange={(event) => onQuery(event.target.value)} />
            {query && <button className="icon-button clear-search" type="button" aria-label="Clear search" onClick={() => onQuery('')}><X size={16} /></button>}
          </div>
        )}
        <span className="map-label"><Layers3 size={14} />{isDemo ? 'Demo map' : 'Schematic map'}</span>
        {centre && visible(centre) && <span className="map-centre" title="Group midpoint" aria-label="Group midpoint" style={position(centre)}><Crosshair size={17} /></span>}
        {people.filter(visible).map((member) => (
          <span className="member-pin" key={member.id} style={position(member)} title={member.name + ' · ' + member.label}>{member.name.slice(0, 1).toUpperCase()}</span>
        ))}
        {located.filter(visible).map((place) => {
          const Icon = iconFor[place.category] || MapPin
          return (
            <div key={place.id} className={'map-marker' + (selectedId === place.id ? ' marker-selected' : '')} style={position(place)}>
              <button
                type="button" className={'venue-pin' + (place.id === bestId ? ' best-pin' : '')}
                aria-label={place.name} aria-pressed={selectedId === place.id}
                onClick={() => onSelect(place.id)}
              ><Icon size={16} strokeWidth={2} /></button>
              {selectedId === place.id && <span className="marker-tooltip">{place.name}</span>}
            </div>
          )
        })}
        <div className="map-controls">
          <button className="icon-button fit-map" type="button" title="Fit map" aria-label="Fit map" onClick={reset}><Crosshair size={17} /></button>
          <div className="zoom-pair">
            <button className="icon-button" type="button" aria-label="Zoom in" disabled={zoom >= 2.3} onClick={() => setZoom((value) => Math.min(2.3, value + .35))}><Plus size={18} /></button>
            <button className="icon-button" type="button" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => setZoom((value) => Math.max(1, value - .35))}><Minus size={18} /></button>
          </div>
        </div>
        <span className="map-caption"><Compass size={13} /> {isDemo ? 'Singapore · illustrative locations' : 'Approximate locations'}</span>
        {located.length === 0 && (
          <div className="map-empty"><MapPin size={17} /> {query ? 'No matching pins' : 'Saved places with coordinates appear here'}</div>
        )}
      </div>
      {footer && <div className="map-footer">{footer}</div>}
    </section>
  )
}
