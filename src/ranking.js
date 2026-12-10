export const rankingModes = [
  { id: 'fairest', label: 'Fairest' },
  { id: 'nearest', label: 'Nearest' },
  { id: 'most-saved', label: 'Most saved' },
]

export function hasCoordinates(point) {
  return Boolean(point)
    && Number.isFinite(point.latitude) && Math.abs(point.latitude) <= 90
    && Number.isFinite(point.longitude) && Math.abs(point.longitude) <= 180
}

export function locatedMembers(members) {
  return [...new Map(members.filter(hasCoordinates).map((member) => [member.id, member])).values()]
}

export function midpoint(members) {
  const located = locatedMembers(members)
  if (!located.length) return null
  const totals = located.reduce((sum, point) => ({
    latitude: sum.latitude + point.latitude,
    longitude: sum.longitude + point.longitude,
  }), { latitude: 0, longitude: 0 })
  return { latitude: totals.latitude / located.length, longitude: totals.longitude / located.length }
}

export function distanceKm(a, b) {
  if (!hasCoordinates(a) || !hasCoordinates(b)) return null
  const radians = Math.PI / 180
  const latitude = (b.latitude - a.latitude) * radians
  const longitude = (b.longitude - a.longitude) * radians
  const haversine = Math.sin(latitude / 2) ** 2 + Math.cos(a.latitude * radians)
    * Math.cos(b.latitude * radians) * Math.sin(longitude / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, haversine))))
}

export function rankPlaces(places, members, mode = 'fairest') {
  const located = locatedMembers(members)
  if (!located.length) return { ranked: [], unranked: places }

  const ranked = []
  const unranked = []
  const memberIds = new Set(members.map((member) => member.id))

  for (const place of places) {
    if (!hasCoordinates(place)) {
      unranked.push(place)
      continue
    }

    const distances = located.map((member) => distanceKm(place, member))
    ranked.push({
      ...place,
      average: distances.reduce((total, distance) => total + distance, 0) / distances.length,
      maximum: Math.max(...distances),
      interested: new Set((place.sharedBy ?? []).filter((id) => memberIds.has(id))).size,
    })
  }

  ranked.sort((a, b) => {
    const mostSaved = b.interested - a.interested
    const nearest = a.average - b.average
    const fairest = a.maximum - b.maximum
    const stable = a.id < b.id ? -1 : Number(a.id !== b.id)
    if (mode === 'nearest') return nearest || fairest || mostSaved || stable
    if (mode === 'most-saved') return mostSaved || fairest || nearest || stable
    return fairest || nearest || mostSaved || stable
  })

  return { ranked, unranked }
}
