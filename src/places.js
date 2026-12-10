export const categories = ['Food', 'Cafés', 'Activities', 'Shops', 'Other']

export const area = { west: 103.722, east: 104.007, south: 1.264, north: 1.423 }

export const demoPlaces = [
  { id: 'olive', name: 'Olive & Twine', category: 'Food', address: 'Tiong Bahru', latitude: 1.298, longitude: 103.819, photo: 0, note: 'Handmade pasta for a long lunch.', sharedBy: ['mei', 'dan', 'jin'] },
  { id: 'sunday', name: 'Sunday Matcha', category: 'Cafés', address: 'Arab Street', latitude: 1.318, longitude: 103.901, photo: 1, note: 'A sunny corner for matcha and a catch-up.', sharedBy: ['mei', 'dan', 'jin', 'haz'] },
  { id: 'courtyard', name: 'Courtyard Goods', category: 'Shops', address: 'River Valley', latitude: 1.325, longitude: 103.853, photo: 2, note: 'Small independent design shops in a leafy courtyard.', sharedBy: ['mei', 'haz'] },
  { id: 'fern', name: 'The Fern Room', category: 'Activities', address: 'Botanic Gardens', latitude: 1.348, longitude: 103.802, note: 'An afternoon wandering through a garden studio.', sharedBy: ['jin', 'haz'] },
  { id: 'daybreak', name: 'Daybreak Social', category: 'Food', address: 'Joo Chiat', latitude: 1.367, longitude: 103.937, note: 'A neighbourhood counter for breakfast with friends.', sharedBy: ['dan'] },
]

export const origins = [
  { label: 'Clementi MRT', latitude: 1.3151, longitude: 103.7652 },
  { label: 'Novena MRT', latitude: 1.3202, longitude: 103.8438 },
  { label: 'Kallang MRT', latitude: 1.3115, longitude: 103.8714 },
  { label: 'Serangoon MRT', latitude: 1.3497, longitude: 103.8737 },
  { label: 'Jurong East MRT', latitude: 1.3329, longitude: 103.7433 },
  { label: 'Paya Lebar MRT', latitude: 1.3181, longitude: 103.8931 },
  { label: 'Woodlands MRT', latitude: 1.4369, longitude: 103.7866 },
  { label: 'Tampines MRT', latitude: 1.3533, longitude: 103.9452 },
  { label: 'HarbourFront MRT', latitude: 1.2654, longitude: 103.8215 },
  { label: 'Orchard MRT', latitude: 1.304, longitude: 103.8318 },
]

export const demoMembers = [
  { ...origins[0], id: 'mei', name: 'Mei', color: 'sage' },
  { ...origins[1], id: 'dan', name: 'Daniel', color: 'rose' },
  { ...origins[2], id: 'jin', name: 'Jin', color: 'sand' },
  { ...origins[3], id: 'haz', name: 'Hazel', color: 'blue' },
]

export function searchPlaces(places, query) {
  const term = query.toLowerCase().trim()
  return places.filter((place) =>
    [place.name, place.category, place.address, place.note].some((value) => value?.toLowerCase().includes(term)),
  )
}

export function readSource(input) {
  try {
    const url = new URL(input.trim())
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''
  } catch {
    return ''
  }
}
