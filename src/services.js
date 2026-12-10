const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const liveConfigured = Boolean(url && key)
export const importConfigured = liveConfigured && import.meta.env.VITE_ENABLE_GEMINI_IMPORT === 'true'

let clientPromise
let sessionPromise
function client() {
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js').then(({ createClient }) => createClient(url, key))
  }
  return clientPromise
}

export async function getLivePlaces() {
  const db = await client()
  if (!sessionPromise) {
    sessionPromise = ensureSession(db).finally(() => { sessionPromise = null })
  }
  await sessionPromise
  const { data, error } = await db.from('saved_places').select('*').order('created_at', { ascending: false })
  if (error) throw error
  return data.map(fromRow)
}

async function ensureSession(db) {
  const { data, error } = await db.auth.getSession()
  if (error) throw error
  if (data.session) return
  const { error: signInError } = await db.auth.signInAnonymously()
  if (signInError) throw signInError
}

function fromRow(row) {
  return {
    id: row.id, name: row.name, category: row.category, address: row.address,
    latitude: row.latitude, longitude: row.longitude, sourceUrl: row.source_url, note: row.note,
  }
}

export async function storeLivePlace(place) {
  const db = await client()
  const { data, error } = await db.from('saved_places').insert({
    id: place.id, name: place.name, category: place.category, address: place.address,
    latitude: place.latitude, longitude: place.longitude, source_url: place.sourceUrl || null,
    note: place.note, provenance: place.latitude === null ? null : 'user_provided',
  }).select().single()
  if (error?.code === '23505') {
    const { data: existing, error: readError } = await db.from('saved_places').select('*').eq('id', place.id).maybeSingle()
    if (existing) return fromRow(existing)
    throw readError ?? new Error('That place is already in your collection.')
  }
  if (error) throw error
  return fromRow(data)
}

export async function removeLivePlace(id) {
  const db = await client()
  const { error } = await db.from('saved_places').delete().eq('id', id)
  if (error) throw error
}

export async function importVenue(payload, signal) {
  const db = await client()
  const { data, error } = await db.functions.invoke('import-place', { body: payload, signal })

  if (error) {
    const body = await error.context?.json?.().catch(() => null)
    throw new Error(body?.message || 'Import is temporarily unavailable. Your input is still here.')
  }

  return data
}
