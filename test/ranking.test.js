import assert from 'node:assert/strict'
import test from 'node:test'
import { demoMembers, demoPlaces } from '../src/places.js'
import { distanceKm, hasCoordinates, midpoint, rankPlaces } from '../src/ranking.js'

test('distance is symmetric, finite and measured in kilometres', () => {
  const a = { latitude: 0, longitude: 0 }
  const b = { latitude: 0, longitude: 1 }
  assert.equal(distanceKm(a, a), 0)
  assert.equal(distanceKm(a, b), distanceKm(b, a))
  assert.ok(Math.abs(distanceKm(a, b) - 111.195) < .001)
  assert.equal(distanceKm(a, { ...b, latitude: 91 }), null)
  assert.equal(hasCoordinates({ latitude: null, longitude: 0 }), false)
})

test('missing and repeated starting points do not skew the midpoint', () => {
  assert.equal(midpoint([]), null)
  assert.deepEqual(midpoint([
    { id: 'a', latitude: 2, longitude: 10 },
    { id: 'a', latitude: 2, longitude: 10 },
    { id: 'b', latitude: 4, longitude: 20 },
    { id: 'c', latitude: null, longitude: null },
  ]), { latitude: 3, longitude: 15 })
})

test('the demo recommendation changes with the ranking preference', () => {
  const fairest = rankPlaces(demoPlaces, demoMembers, 'fairest').ranked
  const nearest = rankPlaces(demoPlaces, demoMembers, 'nearest').ranked
  const saved = rankPlaces(demoPlaces, demoMembers, 'most-saved').ranked
  assert.equal(fairest[0].id, 'olive')
  assert.equal(nearest[0].id, 'courtyard')
  assert.equal(saved[0].id, 'sunday')
  assert.equal(saved[0].interested, 4)
})

test('ties are deterministic and only distinct group members count as shared saves', () => {
  const member = { id: 'a', latitude: 0, longitude: 0 }
  const places = [
    { ...member, id: 'b', sharedBy: ['a', 'a'] },
    { ...member, id: 'a', sharedBy: ['a', 'outside'] },
    { id: 'unranked', latitude: null, longitude: null },
  ]
  for (const mode of ['fairest', 'nearest', 'most-saved']) {
    const { ranked, unranked } = rankPlaces(places, [member, member], mode)
    assert.deepEqual(ranked.map(({ id, interested, maximum }) => [id, interested, maximum]), [['a', 1, 0], ['b', 1, 0]])
    assert.deepEqual(unranked.map(({ id }) => id), ['unranked'])
  }
  assert.deepEqual(rankPlaces(places, []), { ranked: [], unranked: places })
  assert.deepEqual(rankPlaces([], [member]), { ranked: [], unranked: [] })
})
