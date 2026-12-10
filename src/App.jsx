import { useEffect, useState } from 'react'
import { ArrowRight, Bookmark, Check, Compass, Database, LoaderCircle, MapPin, Plus, Search, Signal, Users, X } from 'lucide-react'
import MapPanel from './MapPanel'
import { Category, EmptyPlaces, PlaceCard } from './PlaceCards'
import { Dialog, PlaceDialog, SaveDialog } from './Dialogs'
import { demoOuting, emptyOuting, GroupList, GroupPlanner, OutingDialog } from './Groups'
import { categories, demoPlaces, searchPlaces } from './places'
import { getLivePlaces, liveConfigured, removeLivePlace, storeLivePlace } from './services'

const tabs = [
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'saved', label: 'Saved', icon: Bookmark },
  { id: 'groups', label: 'Groups', icon: Users },
]

function readLocation() {
  const parts = window.location.hash.slice(1).split('/')
  const live = parts[0] === 'live'
  const page = parts[live ? 1 : 0]
  return { live, page: ['saved', 'groups', 'outing'].includes(page) ? page : 'explore' }
}

function Wordmark() {
  return <span className="wordmark"><span className="brand-mark"><Compass size={19} strokeWidth={1.8} /></span>let’s go<span className="wordmark-dot">.</span></span>
}

export default function App() {
  const [route, setRoute] = useState(readLocation)
  const [demo, setDemo] = useState(demoPlaces)
  const [livePlaces, setLivePlaces] = useState([])
  const [liveState, setLiveState] = useState({ loading: false, error: '', ready: false })
  const [retry, setRetry] = useState(0)
  const [query, setQuery] = useState('')
  const [savedQuery, setSavedQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [selected, setSelected] = useState(null)
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState('')
  const [outings, setOutings] = useState({ demo: null, live: null })
  const [sampleActive, setSampleActive] = useState(true)
  const isDemo = !route.live
  const available = isDemo || liveState.ready
  const places = isDemo ? demo : livePlaces
  const zone = isDemo ? 'demo' : 'live'
  const custom = outings[zone]
  const outing = isDemo && (sampleActive || !custom) ? demoOuting : custom
  const activeTab = route.page === 'outing' ? 'groups' : route.page

  useEffect(() => {
    const onChange = () => {
      setRoute(readLocation())
      setDialog(null)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  useEffect(() => {
    if (!route.live || !liveConfigured) return undefined
    let active = true
    setLiveState({ loading: true, error: '', ready: false })
    getLivePlaces()
      .then((data) => {
        if (!active) return
        setLivePlaces(data)
        setLiveState({ loading: false, error: '', ready: true })
      })
      .catch((issue) => {
        if (active) setLiveState({ loading: false, error: issue.message || 'Could not load your collection.', ready: false })
      })
    return () => { active = false }
  }, [route.live, retry])

  useEffect(() => {
    if (!notice) return undefined
    const timer = window.setTimeout(() => setNotice(''), 4200)
    return () => window.clearTimeout(timer)
  }, [notice])

  function navigate(page, live = route.live) {
    const hash = live ? 'live/' + page : page
    if (window.location.hash !== '#' + hash) window.location.hash = hash
  }

  function switchMode(live) {
    if (live === route.live) return
    if (live && !liveConfigured) {
      setDialog({ type: 'live' })
      return
    }
    setQuery('')
    setSavedQuery('')
    setCategory('All')
    setSelected(null)
    setNotice('')
    navigate('explore', live)
  }

  async function savePlace(place) {
    if (places.some((item) => item.id !== place.id && item.name.toLowerCase() === place.name.toLowerCase()
      && item.address.toLowerCase() === place.address.toLowerCase())) {
      throw new Error('That place is already in your collection.')
    }
    const saved = isDemo ? place : await storeLivePlace(place)
    const update = isDemo ? setDemo : setLivePlaces
    update((current) => [saved, ...current.filter((item) => item.id !== saved.id)])
    setSelected(saved.id)
    setQuery('')
    setSavedQuery('')
    setCategory('All')
    setDialog(null)
    setNotice(saved.name + ' saved')
  }

  async function removePlace(place) {
    if (!isDemo) await removeLivePlace(place.id)
    const update = isDemo ? setDemo : setLivePlaces
    update((current) => current.filter((item) => item.id !== place.id))
    if (selected === place.id) setSelected(null)
    setDialog(null)
    setNotice(place.name + ' removed')
  }

  function openOuting(group = (isDemo ? demoOuting : custom)) {
    if (!group) {
      setDialog({ type: 'outing', outing: emptyOuting })
      return
    }
    if (isDemo) setSampleActive(group.sample)
    navigate('outing')
  }

  const mapPlaces = searchPlaces(places, query)
  const collection = searchPlaces(places, savedQuery).filter((place) => category === 'All' || category === place.category)
  const recent = query ? mapPlaces : places.slice(0, 3)
  const showSave = () => setDialog({ type: 'save' })
  const detail = (place) => { setSelected(place.id); setDialog({ type: 'place', place }) }
  const goTab = (tab) => { setSelected(null); navigate(tab) }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a href={isDemo ? '#explore' : '#live/explore'} className="brand-link" aria-label="LetsGo Explore"><Wordmark /></a>
        <p className="brand-tagline">From saved to going.</p>
        <nav className="side-nav" aria-label="Main navigation">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button type="button" key={id} aria-current={activeTab === id ? 'page' : undefined} onClick={() => goTab(id)}><Icon size={20} strokeWidth={1.7} /> {label}</button>
          ))}
        </nav>
        {available && (
          <div className="sidebar-bottom">
            <div className="sidebar-outing">
              <span className="sidebar-outing-icon"><Users size={20} strokeWidth={1.7} /></span>
              <h2>Make a plan</h2>
              <p>Find a good spot for everyone.</p>
              <button type="button" className="text-button" onClick={() => openOuting()}>Open planner <ArrowRight size={16} /></button>
            </div>
          </div>
        )}
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-inner">
            <a href={isDemo ? '#explore' : '#live/explore'} className="mobile-brand brand-link" aria-label="LetsGo Explore"><Wordmark /></a>
            <span className="topbar-location"><MapPin size={17} strokeWidth={1.8} /> Singapore</span>
            <div className="mode-switch" role="group" aria-label="App mode">
              <button type="button" className={isDemo ? 'active' : ''} aria-pressed={isDemo} onClick={() => switchMode(false)}><span className="live-dot" /> Explore demo</button>
              <button type="button" className={!isDemo ? 'active' : ''} aria-pressed={!isDemo} onClick={() => switchMode(true)}><Signal size={15} /> {isDemo ? 'Try live' : 'Live'}</button>
            </div>
          </div>
        </header>
        <main className="main-content" id="main-content">
          {!available ? (
            <div className="live-empty empty-state">
              {liveState.loading ? <LoaderCircle className="spinner" size={30} /> : <Database size={30} />}
              <h1>{liveState.loading ? 'Opening your collection…' : 'Live collection unavailable'}</h1>
              <p>{liveState.loading ? 'Connecting to Supabase.' : liveConfigured ? liveState.error || 'Try reconnecting to Supabase.' : 'This preview is running in demo mode. Live saves need a connected Supabase project.'}</p>
              {!liveState.loading && <div className="inline-actions"><button type="button" className="button secondary" onClick={() => switchMode(false)}>Explore demo</button>{liveConfigured && <button type="button" className="button primary" onClick={() => setRetry((attempt) => attempt + 1)}>Try again</button>}</div>}
            </div>
          ) : route.page === 'explore' ? (
            <>
              <div className="page-heading">
                <div><h1>Where to next?</h1><p>Good places, better company.</p></div>
                <button className="button primary hero-action" type="button" onClick={showSave}><Plus size={20} /> Save a place</button>
              </div>
              <MapPanel
                places={mapPlaces} selectedId={selected} onSelect={(id) => setSelected((current) => current === id ? null : id)}
                query={query} onQuery={(value) => { setQuery(value); setSelected(null) }} isDemo={isDemo}
                footer={<><span className="map-count"><span className="map-count-icon"><Bookmark size={15} /></span><strong>{query ? mapPlaces.length + ' matching' : places.length + ' saved'} {(!query && places.length === 1) || (query && mapPlaces.length === 1) ? 'place' : 'places'}</strong></span><span className="map-footer-note">{isDemo ? 'A sample collection to explore' : 'Your private collection'}</span></>}
              />
              <section className="recent">
                <div className="section-heading">
                  <h2>{query ? 'Search results' : 'Recent saves'}</h2>
                  <button type="button" className="text-button" onClick={() => goTab('saved')}>View all saved <ArrowRight size={17} /></button>
                </div>
                {recent.length ? <div className="place-grid">{recent.map((place) => <PlaceCard key={place.id} place={place} selected={place.id === selected} onOpen={detail} />)}</div> : <EmptyPlaces searching={Boolean(query)} onAdd={showSave} />}
              </section>
            </>
          ) : route.page === 'saved' ? (
            <>
              <div className="page-heading">
                <div><h1>Saved places.</h1><p>All the places you’ve been meaning to try.</p></div>
                <button type="button" className="button primary hero-action" onClick={showSave}><Plus size={20} /> Save a place</button>
              </div>
              <div className="collection-tools">
                <div className="collection-search"><Search size={18} /><input aria-label="Search collection" placeholder="Search your collection" value={savedQuery} onChange={(event) => setSavedQuery(event.target.value)} />{savedQuery && <button className="icon-button" type="button" aria-label="Clear collection search" onClick={() => setSavedQuery('')}><X size={16} /></button>}</div>
                <div className="categories" role="group" aria-label="Filter by category">
                  {['All', ...categories].map((option) => <button key={option} className={option === category ? 'active' : ''} type="button" aria-pressed={option === category} onClick={() => setCategory(option)}>{option === 'All' ? option : <Category category={option} />}</button>)}
                </div>
              </div>
              <p className="collection-count">{collection.length} {collection.length === 1 ? 'place' : 'places'}</p>
              {collection.length ? <div className="place-grid collection-grid">{collection.map((place) => <PlaceCard key={place.id} place={place} onOpen={detail} />)}</div> : <EmptyPlaces searching={Boolean(savedQuery || category !== 'All')} onAdd={showSave} />}
            </>
          ) : route.page === 'outing' && outing ? (
            <GroupPlanner key={zone + outing.name + outing.sample} outing={outing} places={places} isDemo={isDemo} onBack={() => navigate('groups')} onEdit={() => setDialog({ type: 'outing', outing })} />
          ) : (
            <GroupList isDemo={isDemo} outing={custom} places={places} onOpen={openOuting} onCreate={() => setDialog({ type: 'outing', outing: emptyOuting })} />
          )}
        </main>
      </div>
      <nav className="bottom-nav" aria-label="Mobile navigation">
        {tabs.map(({ id, label, icon: Icon }) => <button type="button" key={id} aria-current={activeTab === id ? 'page' : undefined} onClick={() => goTab(id)}><Icon size={22} strokeWidth={1.7} /><span>{label}</span></button>)}
      </nav>
      {notice && <div className="toast" role="status"><Check size={17} /> {notice}<button type="button" className="icon-button" aria-label="Dismiss notification" onClick={() => setNotice('')}><X size={15} /></button></div>}
      {dialog?.type === 'save' && <SaveDialog isDemo={isDemo} onClose={() => setDialog(null)} onSave={savePlace} />}
      {dialog?.type === 'place' && <PlaceDialog place={dialog.place} onClose={() => setDialog(null)} onRemove={removePlace} />}
      {dialog?.type === 'outing' && <OutingDialog outing={dialog.outing} places={places} onClose={() => setDialog(null)} onSave={(next) => { setOutings((current) => ({ ...current, [zone]: next })); setDialog(null); openOuting(next) }} />}
      {dialog?.type === 'live' && (
        <Dialog title="Live mode" subtitle="This preview has a sample collection. Connecting Supabase enables your own private saves and load-on-return." onClose={() => setDialog(null)}>
          <div className="dialog-actions"><button type="button" className="button primary" onClick={() => setDialog(null)}>Continue exploring <ArrowRight size={17} /></button></div>
        </Dialog>
      )}
    </div>
  )
}
