import { useEffect, useRef, useState } from 'react'
import { ArrowRight, BookOpen, Scale, Globe2, MessageCircle, GraduationCap, Search, Menu, X, ChevronRight, Feather, ShieldCheck, LogIn, LogOut, Send, FileText, Gavel, Mail, BriefcaseBusiness, ExternalLink } from 'lucide-react'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import { validateContactPayload } from './lib/validation.js'
import FounderDashboard from './components/FounderDashboard'
import PracticeLab from './components/PracticeLab'
import OfflineHub from './components/OfflineHub'
import CommunityHub from './components/CommunityHub'
import AdminConsole from './components/AdminConsole'
import ClarionLibrary from './components/ClarionLibrary'
import HomeExperience from './components/HomeExperience'

const nav = [
  ['Home','home'],['The Clarion Journal','journal'],['The Clarion Library','library'],['Case Files','case-files'],['World Affairs','world-affairs'],
  ['Moot Court','moot-court'],['The Practice Lab','practice-lab'],['Discussion Forum','forum'],['Case Drops','case-drops'],['Contributor Portfolios','portfolios'],['The Juris Guide','juris-guide'],['Know Your Rights','rights'],['Our Organisation','organisation'],['Contact','contact'],['About Us','about']
]
const navGroups = [
  { label: 'Explore', items: [['The Clarion Journal','journal'],['The Clarion Library','library'],['Case Files','case-files'],['World Affairs','world-affairs'],['Know Your Rights','rights']] },
  { label: 'Learn', items: [['Moot Court','moot-court'],['The Practice Lab','practice-lab'],['Case Drops','case-drops'],['The Juris Guide','juris-guide']] },
  { label: 'Community', items: [['Discussion Forum','forum'],['Community Projects','community'],['Contributor Portfolios','portfolios'],['My Profile','member-profile']] },
  { label: 'About', items: [['About Us','about'],['Our Organisation','organisation'],['Contact','contact']] }
]
const sections = [
  {title:'The Clarion Journal',tag:'RESEARCH & PERSPECTIVE',desc:'Thoughtful writing on law, justice, policy and the institutions that shape our world.',icon:BookOpen,page:'journal'},
  {title:'The Clarion Library',tag:'RESEARCH & RESOURCES',desc:'A searchable collection of legal documents and research materials uploaded by Clarion editors.',icon:BookOpen,page:'library'},
  {title:'Case Files',tag:'CASES, MADE CLEAR',desc:'Understand landmark judgments, legal principles and the reasoning behind decisions.',icon:Scale,page:'case-files'},
  {title:'World Affairs',tag:'THE WORLD, IN CONTEXT',desc:'Current affairs explained with context, reliable sources and room for critical thought.',icon:Globe2,page:'world-affairs'},
  {title:'Moot Court',tag:'LEARN BY ADVOCATING',desc:'Explore fictional legal problems, prepare both sides and practise structured argument.',icon:Gavel,page:'moot-court'},
  {title:'The Practice Lab',tag:'LAW IN PRACTICE',desc:'Explore simulations, practitioner insights, community projects and student portfolios.',icon:BriefcaseBusiness,page:'practice-lab'},
  {title:'Case Drops',tag:'FICTIONAL CASE CHALLENGES',desc:'Work through fictional briefs, identify issues and build research notes.',icon:Scale,page:'case-drops'},
  {title:'Contributor Portfolios',tag:'DOCUMENT YOUR WORK',desc:'Create a private draft portfolio of research, projects and learning.',icon:FileText,page:'portfolios'},
  {title:'Discussion Forum',tag:'IDEAS IN DIALOGUE',desc:'A moderated space for members to discuss law, public policy and society respectfully.',icon:MessageCircle,page:'forum'},
  {title:'The Juris Guide',tag:'YOUR FIRST STEPS IN LAW',desc:'Explore legal education, pathways, entrance exams, opportunities and essential skills.',icon:GraduationCap,page:'juris-guide'},
  {title:'Know Your Rights',tag:'LAW IN EVERYDAY LIFE',desc:'Accessible educational explainers on legal rights, institutions and civic awareness.',icon:ShieldCheck,page:'rights'},
]
const pageCopy = {
  journal:['The Clarion Journal','Ideas deserve careful research, clear writing and responsible publication.'],
  library:['The Clarion Library','A searchable research collection, organised and maintained by authorised Clarion editors.'],
  'case-files':['Case Files','Go beyond the headline. Explore facts, legal questions, reasoning and the wider significance of cases.'],
  'world-affairs':['World Affairs','A developing knowledge desk for current affairs, governance, diplomacy, policy, science, environment and society.'],
  'moot-court':['Moot Court','A learning space for simulated legal problems, structured arguments and constructive feedback.'],
  'practice-lab':['The Practice Lab','Practical learning, practitioner perspectives and student work beyond the classroom.'],
  'case-drops':['Case Drops','Fictional case briefs for research, issue-spotting and structured writing.'],
  portfolios:['Contributor Portfolios','A private space to organise research, projects and skills.'],
  forum:['Discussion Forum','A respectful, source-aware space for members to exchange ideas and ask thoughtful questions.'],
  'juris-guide':['The Juris Guide','A starting point for students exploring law as a subject and a future pathway.'],
  rights:['Know Your Rights','Accessible educational explainers on legal rights, institutions and civic awareness.'],
  about:['About Clarion','Clarity in thought. Integrity in justice.'],
  organisation:['Our Organisation','Meet the founding structure and understand how Clarion is organised.'],
  contact:['Contact Clarion','Send a general enquiry, collaboration idea or question to the founding team.'],
  community:['Community','Ideas grow through participation.'],
  'member-profile':['Member profile','Choose what you would like the Clarion community to see.'],
  'admin-console':['Administration','A focused workspace for authorised Clarion administrators.']
}

function App() {
  const [page,setPage] = useState('home')
  const [mobileOpen,setMobileOpen] = useState(false)
  const [search,setSearch] = useState('')
  const [user,setUser] = useState(null)
  const [profile,setProfile] = useState(null)
  const [authOpen,setAuthOpen] = useState(false)
  const [authMode,setAuthMode] = useState('signin')
  const [authFeedback,setAuthFeedback] = useState('')
  const authPreviousFocus = useRef(null)
  const articlePreviousFocus = useRef(null)
  const [authEmail,setAuthEmail] = useState('')
  const [authPassword,setAuthPassword] = useState('')
  const [displayName,setDisplayName] = useState('')
  const [notice,setNotice] = useState('')
  const [articles,setArticles] = useState([])
  const [selectedArticle,setSelectedArticle] = useState(null)
  const [forumPosts,setForumPosts] = useState([])
  const [mootCases,setMootCases] = useState([])
  const [selectedMootCase,setSelectedMootCase] = useState(null)
  const [showSubmit,setShowSubmit] = useState(false)
  const [draftTitle,setDraftTitle] = useState('')
  const [draftBody,setDraftBody] = useState('')
  const [contactName,setContactName] = useState('')
  const [contactEmail,setContactEmail] = useState('')
  const [contactSubject,setContactSubject] = useState('')
  const [contactMessage,setContactMessage] = useState('')
  const [busy,setBusy] = useState(false)

  useEffect(() => {
    if (!supabase) return
    let active = true
    let authEventReceived = false
    const {data:{subscription}} = supabase.auth.onAuthStateChange((event,session) => {
      authEventReceived = true
      if (active) setUser(session?.user ?? null)
      if (active && event === 'PASSWORD_RECOVERY') {
        setAuthMode('update-password')
        setAuthFeedback('')
        setAuthOpen(true)
      }
    })
    supabase.auth.getSession()
      .then(({data,error}) => {
        // A newer auth event always wins over the initial asynchronous session read.
        if (active && !error && !authEventReceived) setUser(data.session?.user ?? null)
      })
      .catch(() => {
        if (active && !authEventReceived) setNotice('Your session could not be checked. Please try signing in again.')
      })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    let active = true
    if (!supabase || !user) {
      setProfile(null)
      return () => { active = false }
    }
    supabase.from('profiles').select('id,display_name,role').eq('id', user.id).single()
      .then(({data}) => { if (active) setProfile(data || null) })
      .catch(() => { if (active) setProfile(null) })
    return () => { active = false }
  }, [user])

  useEffect(() => {
    if (!authOpen) {
      authPreviousFocus.current?.focus?.()
      authPreviousFocus.current = null
      return
    }
    if (!authPreviousFocus.current) authPreviousFocus.current = document.activeElement
    const dialog = document.querySelector('.auth-modal')
    const focusable = () => [...(dialog?.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href],select,textarea,[tabindex]:not([tabindex="-1"])') || [])]
    focusable()[0]?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = event => {
      if (event.key === 'Escape') { setAuthOpen(false); return }
      if (event.key !== 'Tab') return
      const items = focusable()
      if (!items.length) { event.preventDefault(); dialog?.focus(); return }
      const first = items[0], last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [authOpen, authMode])

  useEffect(() => {
    if (!selectedArticle) {
      articlePreviousFocus.current?.focus?.()
      articlePreviousFocus.current = null
      return
    }
    articlePreviousFocus.current = document.activeElement
    const dialog = document.querySelector('.article-reader')
    const focusable = () => [...(dialog?.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])') || [])]
    focusable()[0]?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = event => {
      if (event.key === 'Escape') { setSelectedArticle(null); return }
      if (event.key !== 'Tab') return
      const items = focusable()
      if (!items.length) { event.preventDefault(); dialog?.focus(); return }
      const first = items[0], last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [selectedArticle])

  useEffect(() => {
    const root = document.querySelector('main')
    if (!root) return
    document.documentElement.classList.add('motion-ready')
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    const elements = new Set()
    const reveal = (element) => {
      if (!(element instanceof Element)) return
      if (element.matches('[data-reveal]')) elements.add(element)
      element.querySelectorAll?.('[data-reveal]').forEach(child => elements.add(child))
      elements.forEach(node => {
        if (node.dataset.motionObserved) return
        if (reduceMotion || !('IntersectionObserver' in window)) {
          node.classList.add('is-visible')
          return
        }
        node.dataset.motionObserved = 'true'
        observer.observe(node)
      })
    }
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }) : null
    reveal(root)
    const mutations = new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(reveal))
    })
    mutations.observe(root, { childList: true, subtree: true })
    return () => {
      mutations.disconnect()
      observer?.disconnect()
    }
  }, [page])

  useEffect(() => {
    let active = true
    setArticles([])
    setSelectedArticle(null)
    setMootCases([])
    setForumPosts([])
    if (!supabase) return () => { active = false }

    const loadPageContent = async () => {
      try {
        if (['journal','case-files','world-affairs','rights','juris-guide','case-drops','practice-lab'].includes(page)) {
          const section = page === 'rights' ? 'know-your-rights' : page === 'juris-guide' ? 'juris-guide' : page
          const {data,error} = await supabase.from('articles')
            .select('id,title,summary,body,sources,jurisdiction,last_checked_at,section,published_at,slug')
            .eq('section',section).eq('status','published')
            .order('published_at',{ascending:false})
          if (error) throw error
          if (active) setArticles(data || [])
        }

        if (page === 'moot-court') {
          const {data,error} = await supabase.from('moot_cases')
            .select('id,title,summary,problem,jurisdiction,sources,last_checked_at')
            .eq('status','published').order('created_at',{ascending:false})
          if (error) throw error
          if (active) setMootCases(data || [])
        }

        if (page === 'forum') {
          const {data,error} = await supabase.from('forum_posts')
            .select('id,title,body,topic,created_at')
            .eq('status','visible').order('created_at',{ascending:false}).limit(30)
          if (error) throw error
          if (active) setForumPosts(data || [])
        }
      } catch {
        if (active) setNotice('This section could not be loaded. Please refresh and try again.')
      }
    }

    loadPageContent()
    return () => { active = false }
  }, [page])

  const go = (target) => { setPage(target); setMobileOpen(false); setSearch(''); window.scrollTo({top:0,behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches?'auto':'smooth'}) }

  async function authenticate(e) {
    e.preventDefault()
    if (!supabase) { setAuthFeedback('Member services are not connected yet.'); return }
    setBusy(true)
    setAuthFeedback('')
    const redirectTo = new URL(import.meta.env.BASE_URL, window.location.origin).toString()
    try {
      if (authMode === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(authEmail.trim().toLowerCase(), { redirectTo })
        if (error) throw error
        setAuthOpen(false)
        setNotice('If the address is registered, a password reset link has been sent.')
      } else if (authMode === 'update-password') {
        const { error } = await supabase.auth.updateUser({ password: authPassword })
        if (error) throw error
        setAuthOpen(false)
        setAuthPassword('')
        setNotice('Your password has been updated.')
      } else if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: authEmail.trim().toLowerCase(),
          password: authPassword,
          options: { data: { display_name: displayName.trim() || 'Clarion Member' }, emailRedirectTo: redirectTo }
        })
        if (error) throw error
        if (data?.session) {
          setAuthOpen(false)
          setAuthPassword('')
          setNotice('Your Clarion account is ready. Founder access will appear after an administrator verifies your role.')
        } else {
          setAuthFeedback('Account created. Check your email to confirm your address before signing in. If no email arrives, ask a founder to check the temporary registration instructions.')
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: authEmail.trim().toLowerCase(), password: authPassword })
        if (error) throw error
        setAuthOpen(false)
        setAuthPassword('')
        setNotice('Welcome back.')
      }
    } catch (error) {
      if (error?.code === 'over_email_send_rate_limit' || error?.status === 429) {
        setAuthFeedback('Clarion registration emails are temporarily rate-limited. Please wait before trying again; repeated attempts will not send another email. We are working on a more reliable email sender.')
      } else {
        setAuthFeedback(error?.message || 'Authentication could not be completed. Please try again.')
      }
    } finally {
      setBusy(false)
    }
  }
  async function signOut() {
    try {
      const {error} = await supabase?.auth.signOut()
      if (error) throw error
      setUser(null)
      setNotice('You have signed out.')
    } catch (error) {
      setNotice(error?.message || 'Sign out could not be completed. Please try again.')
    }
  }

  async function submitWork(e) {
    e.preventDefault()
    if (!user) { setAuthOpen(true); setNotice('Sign in to submit work.'); return }
    if (!supabase) return
    setBusy(true)
    try {
      const {error} = await supabase.from('submissions').insert({author_id:user.id,title:draftTitle,content:draftBody,section:page==='juris-guide'?'juris-guide':page==='rights'?'know-your-rights':page==='case-drops'?'case-drops':page==='practice-lab'?'practice-lab':page==='case-files'||page==='moot-court'?'case-files':page==='world-affairs'?'world-affairs':'journal'})
      if (error) throw error
      setNotice('Your submission has been sent for review.')
      setDraftTitle('')
      setDraftBody('')
      setShowSubmit(false)
    } catch (error) {
      setNotice(error?.message || 'Your submission could not be sent. Please try again.')
    } finally {
      setBusy(false)
    }
  }
  async function postForum(e) {
    e.preventDefault()
    if (!user) { setAuthOpen(true); setNotice('Sign in as a member to join the discussion.'); return }
    if (!supabase) return
    setBusy(true)
    try {
      const {error} = await supabase.from('forum_posts').insert({author_id:user.id,title:draftTitle,body:draftBody,status:'hidden'})
      if (error) throw error
      setNotice('Your post has been submitted and is awaiting moderator review.')
      setDraftTitle('')
      setDraftBody('')
      setShowSubmit(false)
      const {data, error:refreshError} = await supabase.from('forum_posts').select('id,title,body,topic,created_at').eq('status','visible').order('created_at',{ascending:false}).limit(30)
      if (refreshError) setNotice('Your post was submitted, but the discussion list could not refresh.')
      else setForumPosts(data || [])
    } catch (error) {
      setNotice(error?.message || 'Your post could not be submitted. Please try again.')
    } finally {
      setBusy(false)
    }
  }
  async function reportForumPost(postId) {
    if (!user) { setAuthOpen(true); setNotice('Sign in to report a discussion.'); return }
    if (!supabase) return
    try {
      const {error} = await supabase.from('forum_reports').insert({post_id:postId,reporter_id:user.id,reason:'Community review requested'})
      if (error) throw error
      setNotice('Report sent to the moderation team.')
    } catch (error) {
      setNotice(error?.code === '23505' ? 'You have already reported this discussion.' : 'Report could not be sent: '+(error?.message || 'Please try again.'))
    }
  }
  async function submitMoot(e) {
    e.preventDefault()
    if (!user) { setAuthOpen(true); setNotice('Sign in to participate in Moot Court.'); return }
    if (!supabase || !selectedMootCase) return
    setBusy(true)
    try {
      const {error} = await supabase.from('moot_submissions').insert({case_id:selectedMootCase,author_id:user.id,side:draftTitle,memorial:draftBody})
      if (error) throw error
      setNotice('Your Moot Court argument has been submitted for review.')
      setDraftTitle('')
      setDraftBody('')
      setShowSubmit(false)
      setSelectedMootCase(null)
    } catch (error) {
      setNotice(error?.message || 'Your argument could not be submitted. Please try again.')
    } finally {
      setBusy(false)
    }
  }
  async function sendContact(e) {
    e.preventDefault()
    if (!supabase) { setNotice('Contact form will be available once Supabase is configured.'); return }
    const payload = {
      name: contactName.trim(),
      email: contactEmail.trim().toLowerCase(),
      subject: contactSubject.trim(),
      message: contactMessage.trim(),
      website: String(new FormData(e.currentTarget).get('website') || '').trim()
    }
    const validationError = validateContactPayload(payload)
    if (validationError) {
      setNotice(validationError)
      return
    }
    setBusy(true)
    try {
      const {error} = await supabase.functions.invoke('contact-message', { body: payload })
      if (error) {
        let message = error.message || 'The contact service could not accept your message.'
        if (error.context && typeof error.context.json === 'function') {
          const details = await error.context.json().catch(() => null)
          if (details?.error) message = details.error
        }
        throw new Error(message)
      }
      setNotice('Your message has been sent. Thank you.')
      setContactName('')
      setContactEmail('')
      setContactSubject('')
      setContactMessage('')
    } catch (error) {
      setNotice(error?.message || 'Your message could not be sent. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const currentArticles = articles.filter(a => (a.title+' '+(a.summary||'')).toLowerCase().includes(search.toLowerCase()))

  const contactPanel = <div className="contact-panel" data-reveal><div><Mail size={24}/><h3>Get in touch</h3><p>Questions, collaboration ideas or general enquiries are welcome.</p></div><form onSubmit={sendContact}><input required maxLength={100} aria-label="Your name or preferred name" value={contactName} onChange={e=>setContactName(e.target.value)} placeholder="Your name or preferred name"/><input type="email" required maxLength={254} aria-label="Your email address" value={contactEmail} onChange={e=>setContactEmail(e.target.value)} placeholder="Your email address"/><input required minLength={3} maxLength={140} aria-label="Subject" value={contactSubject} onChange={e=>setContactSubject(e.target.value)} placeholder="Subject"/><textarea required minLength={10} maxLength={3000} aria-label="Your message" rows="4" value={contactMessage} onChange={e=>setContactMessage(e.target.value)} placeholder="Your message"/><input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="contact-honeypot" /><small>Please do not include confidential legal documents or sensitive personal information.</small><button className="primary-btn" disabled={busy}>Send message <ArrowRight size={15}/></button></form></div>

  return <div className="app-shell">
    <div className="topline"><span>AN INDEPENDENT, STUDENT-LED LEGAL RESEARCH & AWARENESS ORGANISATION</span><span className="topline-right">EST. 2026 <i /> INDIA</span></div>
    <header className="header">
      <button className="brand" onClick={()=>go('home')} aria-label="Clarion home"><span className="brand-mark"><Scale size={23}/></span><span><b>CLARION</b><small>LEGAL SOCIETY</small></span></button>
      <nav className="desktop-nav"><button className="home-nav-link" onClick={()=>go("home")} aria-current={page === "home" ? "page" : undefined}>Home</button>{navGroups.map(group=><details className={'nav-dropdown '+(group.items.some(([,id])=>id===page)?'active':'')} key={group.label}><summary>{group.label}<ChevronRight size={13}/></summary><div className="nav-menu">{group.items.map(([label,id])=><button key={id} className={page===id?'active':''} onClick={e=>{go(id);e.currentTarget.closest('details')?.removeAttribute('open')}}>{label}<ChevronRight size={13}/></button>)}</div></details>)}</nav>
      <div className="header-actions">
        {user && <button className="member-btn profile-shortcut" onClick={()=>go('member-profile')}><Feather size={15}/> My profile</button>}
        {profile?.role === 'founder' && <button className="member-btn" onClick={()=>go('founder-dashboard')}><ShieldCheck size={15}/> Founder</button>}
        {['founder','editor'].includes(profile?.role) && <button className="member-btn admin-shortcut" onClick={()=>go('admin-console')}><ShieldCheck size={15}/> Admin</button>}
        {user ? <button className="member-btn" onClick={signOut}><LogOut size={15}/> Sign out</button> : <><button className="member-btn" onClick={()=>{setAuthMode('signup');setAuthFeedback('');setAuthOpen(true)}}><Feather size={15}/> Join Clarion</button><button className="member-btn" onClick={()=>{setAuthMode('signin');setAuthFeedback('');setAuthOpen(true)}}><LogIn size={15}/> Sign in</button></>}
        <button className="mobile-menu" onClick={()=>setMobileOpen(!mobileOpen)} aria-label="Toggle menu" aria-expanded={mobileOpen} aria-controls="mobile-navigation">{mobileOpen?<X/>:<Menu/>}</button>
      </div>
    </header>
    {mobileOpen && <div className="mobile-nav" id="mobile-navigation"><button className="mobile-home-link" onClick={()=>go("home")} aria-current={page === "home" ? "page" : undefined}>Home <ChevronRight size={14}/></button>{navGroups.map(group=><details key={group.label} open={group.items.some(([,id])=>id===page)}><summary>{group.label}<ChevronRight size={14}/></summary>{group.items.map(([label,id])=><button key={id} onClick={e=>{go(id);e.currentTarget.closest('details')?.removeAttribute('open')}}>{label}<ChevronRight size={14}/></button>)}</details>)}</div>}
    <main key={page} className="page-transition">
      {page==='founder-dashboard' ? <FounderDashboard supabase={supabase} user={user} profile={profile}/> : page==='admin-console' ? <section className="page-wrap"><div className="page-hero" data-reveal><div className="eyebrow"><span/> CLARION / ADMINISTRATION</div><h1>Administration</h1><p>A focused workspace for authorised Clarion administrators.</p></div><AdminConsole supabase={supabase} user={user} profile={profile} onNotice={setNotice}/></section> : page==='community' ? <section className="page-wrap"><div className="page-hero" data-reveal><div className="eyebrow"><span/> CLARION / COMMUNITY</div><h1>Community</h1><p>Projects, announcements and ways to contribute.</p></div><CommunityHub supabase={supabase} user={user} profile={profile} onNotice={setNotice} onSignIn={()=>{setAuthMode('signin');setAuthOpen(true)}}/></section> : page==='member-profile' ? <section className="page-wrap"><div className="page-hero" data-reveal><div className="eyebrow"><span/> CLARION / MEMBER SPACE</div><h1>My profile</h1><p>Manage your member card and visibility.</p></div><CommunityHub mode="profile" supabase={supabase} user={user} profile={profile} onNotice={setNotice} onSignIn={()=>{setAuthMode('signin');setAuthOpen(true)}}/></section> : page==='library' ? <section className="page-wrap"><div className="page-hero" data-reveal><div className="eyebrow"><span/> CLARION / RESEARCH LIBRARY</div><h1>The Clarion Library</h1><p>Browse, search and access research resources uploaded directly by authorised Clarion editors.</p></div><ClarionLibrary supabase={supabase} user={user} profile={profile} onNotice={setNotice} onSignIn={()=>{setAuthMode('signin');setAuthOpen(true)}}/></section> : page==='home' ? <>
        <HomeExperience onNavigate={go} />
        <section className="section-wrap"><div className="section-heading" data-reveal><div><div className="eyebrow">EXPLORE CLARION</div><h2>Where curiosity meets <em>the law.</em></h2></div><p>Explore our work, learn at your own pace and find a place to contribute.</p></div><div className="feature-grid">{sections.map((s,i)=><button className="feature-card" data-reveal style={{'--reveal-delay':`${(i%4)*70}ms`}} key={s.page} onClick={()=>go(s.page)}><div className="feature-top"><span className="feature-icon"><s.icon size={21}/></span><span className="feature-index">0{i+1}</span></div><span className="card-tag">{s.tag}</span><h3>{s.title}</h3><p>{s.desc}</p><span className="card-link">Explore section <ArrowRight size={15}/></span></button>)}</div></section>
        <section className="journal-band" data-reveal><div><div className="eyebrow light">A PLACE FOR IDEAS</div><h2>Read closely.<br/><em>Think critically.</em></h2><p>The Clarion Journal brings together student perspectives, accessible legal explainers and research-led writing.</p><button className="light-btn" onClick={()=>go('journal')}>Visit the Journal <ArrowRight size={16}/></button></div><div className="journal-quote"><span>“</span><p>Clarity in thought.<br/>Integrity in justice.</p><small>THE CLARION PRINCIPLE</small></div></section>
        <section className="section-wrap latest" data-reveal><div className="section-heading"><div><div className="eyebrow">START EXPLORING</div><h2>Ideas worth <em>your time.</em></h2></div><button className="outline-btn" onClick={()=>go('journal')}>View all writing <ArrowRight size={15}/></button></div><div className="empty-state" data-reveal><BookOpen size={27}/><h3>No publications yet.</h3><p>Published Clarion writing will appear here once your editors add and approve content.</p></div></section>
      </> : (page==='portfolios' || (['rights','juris-guide','case-drops'].includes(page) && articles.length===0)) ? <section className="page-wrap"><div className="page-hero" data-reveal><div className="eyebrow"><span/> CLARION / {page.toUpperCase().replaceAll('-',' ')}</div><h1>{pageCopy[page]?.[0] || 'Explore Clarion'}</h1><p>{pageCopy[page]?.[1]}</p></div><OfflineHub page={page} onNotice={setNotice} supabase={supabase} user={user}/></section> : <section className="page-wrap">
        <div className="page-hero" data-reveal><div className="eyebrow"><span/> CLARION / {page.toUpperCase().replaceAll('-',' ')}</div><h1>{pageCopy[page]?.[0] || 'Explore Clarion'}</h1><p>{pageCopy[page]?.[1]}</p></div>
        {page==='about' ? <div className="about-content" data-reveal><div><span className="card-tag">OUR IDENTITY</span><h2>Curiosity, guided by <em>integrity.</em></h2><p>Clarion Legal Society is an independent, student-led organisation founded by three students with a profound interest in law, justice and society. We aim to make legal knowledge accessible and create opportunities for young people to explore the law through research, discussion and responsible publication.</p><p>Our work is educational. Clarion is not a law firm or legal consultancy and does not provide legal advice.</p></div><div className="values-list">{['Intellectual curiosity','Integrity and accountability','Accessibility of legal knowledge','Collaboration and respectful dialogue','Justice and civic awareness'].map((v,i)=><div key={v}><span>0{i+1}</span>{v}</div>)}</div></div>
         : page==='organisation' ? <div className="organisation-content" data-reveal>
          <div className="organisation-intro"><span className="card-tag">FOUNDING STRUCTURE</span><h2>Three founders.<br/><em>One shared standard.</em></h2><p>Clarion is led by three student founders. Names and formal titles will be confirmed by the founding team. Responsibilities are divided to keep research, community and organisational work accountable.</p></div>
          <div className="organisation-grid">
            <article className="organisation-card"><span>01</span><h3>Founder One</h3><p>Founder details and formal title to be confirmed.</p><small>ORGANISATION & TECHNOLOGY</small></article>
            <article className="organisation-card"><span>02</span><h3>Founder Two</h3><p>Founder details and formal title to be confirmed.</p><small>RESEARCH & PUBLICATIONS</small></article>
            <article className="organisation-card"><span>03</span><h3>Founder Three</h3><p>Founder details and formal title to be confirmed.</p><small>COMMUNITY & STUDENT DEVELOPMENT</small></article>
          </div>
          <div className="organisation-principles"><span className="card-tag">ACCOUNTABILITY</span><h3>Publication is a shared responsibility.</h3><p>Articles, Moot Court exercises and Library resources require unanimous approval from all three founders for the current version. Changes create a new version and restart the approval process.</p></div>
        </div>
        : page==='contact' ? contactPanel
: page==='practice-lab' ? <PracticeLab articles={currentArticles} onOpenArticle={setSelectedArticle} onSubmit={()=>setShowSubmit(true)} canSubmit={!!user}/> : page==='moot-court' ? <><div className="info-panel" data-reveal><Gavel size={28}/><h2>Learn the craft of legal argument.</h2><p>Read the fictional case problem, identify the legal issues and prepare arguments for either side. These are educational simulations, not actual legal proceedings.</p></div><div className="moot-grid">{mootCases.map(c=><article className="moot-card" data-reveal key={c.id}><span className="card-tag">EDUCATIONAL SIMULATION</span><h3>{c.title}</h3><p>{c.summary}</p><small className="moot-meta">{c.jurisdiction} · sources checked {c.last_checked_at || 'date not recorded'}</small><details><summary>Read the case problem</summary><p>{c.problem}</p></details>{!!c.sources?.length && <details><summary>Sources and further reading</summary><ul>{c.sources.map((source,index)=>{const url=typeof source==='string'?source:source?.url;return /^https?:\/\//i.test(url||'')?<li key={index}><a href={url} target="_blank" rel="noopener noreferrer">Source {index+1} <ExternalLink size={12}/></a></li>:null})}</ul></details>}<button className="primary-btn" onClick={()=>{setSelectedMootCase(c.id);setDraftTitle('petitioner');setDraftBody('');setShowSubmit(true)}}>Submit an argument <ArrowRight size={15}/></button></article>)}</div>{mootCases.length===0&&<div className="empty-state"><Gavel size={27}/><h3>Case problems are being prepared.</h3><p>Educational simulations will appear here when published.</p></div>}</>
        : page==='forum' ? <><div className="toolbar"><span>{forumPosts.length} discussions</span><button className="primary-btn" onClick={()=>setShowSubmit(true)}><MessageCircle size={16}/> Start a discussion</button></div>{forumPosts.length ? <div className="discussion-list">{forumPosts.map(p=><article data-reveal key={p.id}><span className="card-tag">{p.topic}</span><h3>{p.title}</h3><p>{p.body}</p><small>{new Date(p.created_at).toLocaleDateString()}</small><button className="report-link" onClick={()=>reportForumPost(p.id)}>Report to moderators</button></article>)}</div> : <div className="empty-state"><MessageCircle size={27}/><h3>The conversation starts here.</h3><p>Discussion threads will appear here. Anyone can read public discussions; registered members can contribute.</p></div>}</>
        : <><div className="toolbar"><label className="search-field"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search this section"/></label>{user && <button className="primary-btn" onClick={()=>setShowSubmit(true)}><Feather size={16}/> Submit your work</button>}</div>{currentArticles.length ? <div className="article-list">{currentArticles.map((a,i)=><article className="article-row" data-reveal key={a.id||a.title}><span className="article-count">{String(i+1).padStart(2,'0')}</span><div><span className="card-tag">{a.section?.replaceAll('-',' ')}</span><h3>{a.title}</h3><p>{a.summary}</p>{a.jurisdiction && <small className="article-jurisdiction">{a.jurisdiction}</small>}</div><span className="article-date">{a.published_at && !Number.isNaN(Date.parse(a.published_at)) ? new Date(a.published_at).toLocaleDateString() : ''}</span><button className="article-read" onClick={()=>setSelectedArticle(a)}>Read article <ArrowRight size={14}/></button></article>)}</div> : <div className="empty-state"><BookOpen size={27}/><h3>No publications yet.</h3><p>Content will appear here after it has been uploaded and approved by the Clarion editorial team.</p></div>}<p className="public-note">Public reading is open to everyone. Registered members can submit original work for editorial review.</p></>}
        {showSubmit && <form className="submit-panel" data-reveal onSubmit={page==='forum'?postForum:page==='moot-court'?submitMoot:submitWork}><div className="panel-head"><h3>{page==='forum'?'Start a discussion':page==='moot-court'?'Submit your Moot Court argument':'Submit work for review'}</h3><button type="button" onClick={()=>setShowSubmit(false)}><X size={18}/></button></div>{page==='moot-court'?<select required value={draftTitle} onChange={e=>setDraftTitle(e.target.value)}><option value="petitioner">Petitioner</option><option value="respondent">Respondent</option><option value="judge">Judge / Bench notes</option></select>:<input required minLength={3} maxLength={page==='forum'?140:160} value={draftTitle} onChange={e=>setDraftTitle(e.target.value)} placeholder="Title"/>}<textarea required minLength={page==='forum'?10:page==='moot-court'?20:20} maxLength={page==='forum'?5000:page==='moot-court'?20000:30000} rows="5" value={draftBody} onChange={e=>setDraftBody(e.target.value)} placeholder={page==='forum'?'Write your discussion post…':page==='moot-court'?'Write your arguments, issues and proposed remedy…':'Write or paste your submission…'}/><button className="primary-btn" disabled={busy}>{busy?'Sending…':'Send for review'} <Send size={15}/></button></form>}
        {page==='about' && <div className="founders-note" data-reveal><span className="card-tag">FOUNDING TEAM</span><h3>Three students. One shared purpose.</h3><p>Clarion is being established by three student founders. Names and formal titles will be confirmed by the founding team. Responsibilities are currently organised across technology, research and publications, and community and student development.</p></div>}
        {page==='about' && contactPanel}
      </section>}
      {selectedArticle && <div className="article-reader-backdrop" onClick={()=>setSelectedArticle(null)}>
        <article className="article-reader" role="dialog" aria-modal="true" aria-labelledby="article-reader-title" tabIndex="-1" onClick={event=>event.stopPropagation()}>
          <button className="article-reader-close" aria-label="Close article" onClick={()=>setSelectedArticle(null)}><X size={19}/></button>
          <span className="card-tag">{selectedArticle.section?.replaceAll('-',' ')}</span>
          <h2 id="article-reader-title">{selectedArticle.title}</h2>
          {selectedArticle.published_at && <p className="article-reader-date">Published {new Date(selectedArticle.published_at).toLocaleDateString()}</p>}
          {(selectedArticle.jurisdiction || selectedArticle.last_checked_at) && <p className="article-reader-meta">{selectedArticle.jurisdiction || 'Jurisdiction not specified'}{selectedArticle.last_checked_at ? ' · Sources last checked '+selectedArticle.last_checked_at : ''}</p>}
          {selectedArticle.summary && <p className="article-reader-summary">{selectedArticle.summary}</p>}
          <div className="article-reader-body">{selectedArticle.body}</div>
          {!!selectedArticle.sources?.length && <details className="article-reader-sources" open>
            <summary>Sources and further reading ({selectedArticle.sources.length})</summary>
            <ol>{selectedArticle.sources.map((source,index)=>{const url=typeof source==='string'?source:source?.url;return /^https?:\/\//i.test(url||'')?<li key={index}><a href={url} target="_blank" rel="noopener noreferrer">Source {index+1} <ExternalLink size={13}/></a></li>:null})}</ol>
          </details>}
          <p className="article-reader-note">Clarion publishes educational material, not individual legal advice. Verify current law and official sources for your jurisdiction.</p>
        </article>
      </div>}
      {notice && <div className="notice" role="status"><span>{notice}</span><button onClick={()=>setNotice('')}><X size={15}/></button></div>}
    </main>
    <footer><div className="footer-main"><div className="footer-brand"><span className="brand-mark"><Scale size={22}/></span><div><b>CLARION</b><small>LEGAL SOCIETY</small></div></div><p>Clarity in thought. Integrity in justice.</p><div className="footer-links">{nav.slice(1,7).map(([label,id])=><button key={id} onClick={()=>go(id)}>{label}</button>)}</div></div><div className="footer-bottom"><span>© 2026 Clarion Legal Society</span><span>Educational initiative · Not a law firm or legal consultancy</span><span>{isSupabaseConfigured?'MEMBER SERVICES CONNECTED':'FOUNDATION PREVIEW'}</span></div></footer>
    {authOpen && <div className="modal-backdrop" onClick={()=>setAuthOpen(false)}><div className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title" aria-describedby="auth-description" tabIndex="-1" onClick={e=>e.stopPropagation()}><button className="modal-close" aria-label="Close sign-in dialog" onClick={()=>setAuthOpen(false)}><X/></button><div className="eyebrow">CLARION MEMBERS</div><h2 id="auth-title">{authMode==='signin'?'Welcome back.':authMode==='signup'?'Join the conversation.':authMode==='reset'?'Reset your password.':'Choose a new password.'}</h2><p id="auth-description">{authMode==='update-password'?'Choose a new password for your Clarion account.':authMode==='reset'?'Enter your email address and we will send a reset link if an account matches.':'Public reading is open to everyone. A member account is needed to submit work and participate.'}</p><form onSubmit={authenticate}>{authMode==='signup'&&<input aria-label="Display name" value={displayName} onChange={e=>setDisplayName(e.target.value)} placeholder="Display name"/>}{authMode!=='update-password'&&<input type="email" required aria-label="Email address" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} placeholder="Email address"/>}{['signin','signup','update-password'].includes(authMode)&&<input type="password" required minLength="8" aria-label={authMode==='update-password'?'New password':'Password'} value={authPassword} onChange={e=>setAuthPassword(e.target.value)} placeholder={authMode==='update-password'?'New password (at least 8 characters)':'Password (at least 8 characters)'}/>}<button className="primary-btn" disabled={busy}>{busy?'Please wait…':authMode==='signin'?'Sign in':authMode==='signup'?'Create account':authMode==='reset'?'Send reset link':'Update password'} <ArrowRight size={16}/></button></form>{authFeedback&&<p className="auth-feedback" role="status">{authFeedback}</p>}{authMode==='signin'?<><button type="button" className="switch-auth" onClick={()=>{setAuthMode('signup');setAuthFeedback('')}}>New to Clarion? Create an account</button><button type="button" className="switch-auth" onClick={()=>{setAuthMode('reset');setAuthFeedback('')}}>Forgot password?</button></>:<button type="button" className="switch-auth" onClick={()=>{setAuthMode('signin');setAuthPassword('');setAuthFeedback('')}}>Already a member? Sign in</button>}{!isSupabaseConfigured&&<small className="config-hint">Member services activate when the Supabase keys are added to the project environment.</small>}</div></div>}
  </div>
}
export default App
