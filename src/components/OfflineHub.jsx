import { useEffect, useState } from 'react'
import { BookOpen, LockKeyhole, Save, Plus, Trash2, UserRound, ShieldCheck } from 'lucide-react'
import './OfflineHub.css'

const blankProfile = { name: '', bio: '', interests: '', projects: [] }
const noop = () => {}
const portfolioKey = userId => `clarion_portfolio_${userId || 'guest'}`
const readLocal = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}

export default function OfflineHub({ page, onNotice = noop, supabase = null, user = null }) {
  const storageKey = portfolioKey(user?.id)
  const [profile, setProfile] = useState(() => {
    const saved = readLocal(portfolioKey(null), blankProfile)
    return { ...blankProfile, ...saved, projects: Array.isArray(saved?.projects) ? saved.projects : [] }
  })
  const [projectTitle, setProjectTitle] = useState('')
  const [projectSummary, setProjectSummary] = useState('')
  const [busy, setBusy] = useState(false)
  const [loadedKey, setLoadedKey] = useState(portfolioKey(null))

  useEffect(() => {
    let active = true
    if (page !== 'portfolios') {
      setLoadedKey(storageKey)
      return () => { active = false }
    }
    setLoadedKey('')
    const local = readLocal(storageKey, blankProfile)
    setProfile({ ...blankProfile, ...local, projects: Array.isArray(local?.projects) ? local.projects : [] })
    const load = async () => {
      if (!supabase || !user?.id) {
        if (active) setLoadedKey(storageKey)
        return
      }
      try {
        const { data, error } = await supabase.from('learning_progress')
          .select('payload').eq('user_id', user.id).eq('feature', 'portfolio').eq('item_key', 'profile').maybeSingle()
        if (error) throw error
        if (active) {
          if (data?.payload && typeof data.payload === 'object') {
            const next = { ...blankProfile, ...data.payload }
            setProfile({ ...next, projects: Array.isArray(next.projects) ? next.projects : [] })
          }
          setLoadedKey(storageKey)
        }
      } catch {
        if (active) {
          onNotice('Your private portfolio draft is saved on this device; account sync could not be checked.')
          setLoadedKey(storageKey)
        }
      }
    }
    load()
    return () => { active = false }
  }, [page, supabase, user?.id, storageKey, onNotice])

  useEffect(() => {
    if (page !== 'portfolios' || loadedKey !== storageKey) return
    try { localStorage.setItem(storageKey, JSON.stringify(profile)) } catch {
      onNotice('This browser could not save the local portfolio draft.')
    }
  }, [page, profile, loadedKey, storageKey, onNotice])

  async function syncPortfolio(nextProfile) {
    if (!supabase || !user?.id) {
      onNotice('Portfolio saved privately on this device. Sign in to sync it across devices.')
      return
    }
    setBusy(true)
    try {
      const { error } = await supabase.from('learning_progress').upsert({
        user_id: user.id,
        feature: 'portfolio',
        item_key: 'profile',
        payload: nextProfile,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id,feature,item_key' })
      if (error) throw error
      onNotice('Your private portfolio draft has synced to your Clarion account.')
    } catch (error) {
      onNotice('Your changes remain saved on this device. Account sync failed: ' + (error?.message || 'Please try again.'))
    } finally {
      setBusy(false)
    }
  }

  async function savePortfolio(event) {
    event.preventDefault()
    await syncPortfolio(profile)
  }

  async function addProject(event) {
    event.preventDefault()
    const title = projectTitle.trim()
    if (!title) return
    if (profile.projects.length >= 10) {
      onNotice('You can add up to 10 portfolio entries.')
      return
    }
    const next = {
      ...profile,
      projects: [...profile.projects, { id: globalThis.crypto?.randomUUID?.() || 'work-' + Date.now(), title, summary: projectSummary.trim() }]
    }
    setProfile(next)
    setProjectTitle('')
    setProjectSummary('')
    await syncPortfolio(next)
  }

  async function removeProject(id) {
    const next = { ...profile, projects: profile.projects.filter(item => item.id !== id) }
    setProfile(next)
    await syncPortfolio(next)
  }

  if (page === 'case-drops') return <div className="offline-hub">
    <div className="oh-empty" data-reveal>
      <BookOpen size={28}/>
      <span className="oh-kicker">CLARION / CASE DROPS</span>
      <h3>No Case Drops have been published yet.</h3>
      <p>Research briefs will appear here after the Clarion team prepares and approves them. This section is intentionally empty for now.</p>
    </div>
  </div>

  if (page === 'juris-guide') return <div className="offline-hub">
    <div className="oh-empty" data-reveal>
      <BookOpen size={28}/>
      <span className="oh-kicker">CLARION / THE JURIS GUIDE</span>
      <h3>The Juris Guide is being prepared.</h3>
      <p>Verified pathway guidance, study resources and official references will be added after editorial review. No admissions or career information is being presented as current until it has been checked.</p>
    </div>
  </div>

  if (page === 'rights') return <div className="offline-hub">
    <div className="oh-empty" data-reveal>
      <ShieldCheck size={28}/>
      <span className="oh-kicker">CLARION / KNOW YOUR RIGHTS</span>
      <h3>Legal-awareness resources are in preparation.</h3>
      <p>General educational explainers will be published here after source verification and editorial approval. This section will not provide individual legal advice.</p>
    </div>
  </div>

  if (page === 'portfolios' && loadedKey !== storageKey) return <div className="offline-hub"><div className="oh-empty"><BookOpen size={24}/><h3>Loading your private portfolio…</h3></div></div>

  if (page === 'portfolios') return <div className="offline-hub">
    <div className="oh-intro" data-reveal>
      <span className="oh-kicker">CLARION / CONTRIBUTOR PORTFOLIOS</span>
      <h2>Document the work.<br/><em>Show the learning.</em></h2>
      <p>Build a private draft portfolio of research, projects and skills. Nothing is public or verified unless you choose to make selected work visible through your member profile.</p>
    </div>
    <div className="oh-portfolio">
      <form className="oh-work" onSubmit={savePortfolio} data-reveal>
        <span className="oh-kicker">YOUR PRIVATE DRAFT</span>
        <label>Display name or pseudonym<input value={profile.name} maxLength={60} onChange={event => setProfile(current => ({ ...current, name: event.target.value }))} placeholder="How you would like to be credited"/></label>
        <label>Short introduction<textarea rows={3} maxLength={450} value={profile.bio} onChange={event => setProfile(current => ({ ...current, bio: event.target.value }))} placeholder="What subjects or questions interest you?"/></label>
        <label>Areas of interest<input value={profile.interests} maxLength={180} onChange={event => setProfile(current => ({ ...current, interests: event.target.value }))} placeholder="e.g. public policy, constitutional studies"/></label>
        <button className="oh-primary" disabled={busy}><Save size={14}/>{busy ? 'Saving…' : 'Save profile draft'}</button>
        <small>Do not include phone numbers, home addresses, school IDs or private documents.</small>
      </form>
      <div className="oh-card" data-reveal>
        <span className="oh-kicker">PROJECTS & CONTRIBUTIONS</span>
        <h3>{profile.name || 'Your portfolio'}</h3>
        <p>{profile.bio || 'Your introduction will appear here.'}</p>
        <small>{profile.interests || 'Areas of interest not added yet'}</small>
        <form className="oh-work" onSubmit={addProject}>
          <label>Project title<input value={projectTitle} onChange={event => setProjectTitle(event.target.value)} required maxLength={90} placeholder="Research or project title"/></label>
          <label>Short description<textarea rows={3} value={projectSummary} onChange={event => setProjectSummary(event.target.value)} maxLength={350} placeholder="What did you explore or create?"/></label>
          <button className="oh-primary" disabled={busy || profile.projects.length >= 10}><Plus size={14}/>Add project</button>
        </form>
        {profile.projects.map(item => <article className="oh-project" key={item.id}>
          <b>{item.title}</b><p>{item.summary}</p>
          <button className="oh-quiet" type="button" onClick={() => removeProject(item.id)}><Trash2 size={13}/>Remove</button>
        </article>)}
        {!profile.projects.length && <div className="oh-empty compact"><UserRound size={22}/><p>Your saved projects will appear here.</p></div>}
      </div>
    </div>
    <div className="oh-warning"><LockKeyhole size={16}/> Your draft stays private to your account when signed in, or in this browser when signed out. You control what is later shared.</div>
  </div>

  return <div className="offline-hub"><div className="oh-empty"><BookOpen/><h3>Section in preparation</h3></div></div>
}
