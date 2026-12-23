import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Clock3, RefreshCw, ShieldCheck, XCircle } from 'lucide-react'
import './FounderDashboard.css'
import { formatSourceLines, parseSourceLines } from '../lib/validation.js'

const sections = [
  ['journal', 'The Clarion Journal'],
  ['case-files', 'Case Files'],
  ['world-affairs', 'World Affairs'],
  ['know-your-rights', 'Know Your Rights'],
  ['juris-guide', 'The Juris Guide'],
  ['case-drops', 'Case Drops'],
  ['practice-lab', 'The Practice Lab'],
]

const isSourceReviewDue = item => {
  const checked = item.last_checked_at ? new Date(item.last_checked_at).getTime() : NaN
  return !Number.isFinite(checked) || Date.now() - checked > 90 * 24 * 60 * 60 * 1000
}

export default function FounderDashboard({ supabase, user, profile }) {
  const [articles, setArticles] = useState([])
  const [articleRevisions, setArticleRevisions] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [approvals, setApprovals] = useState([])
  const [mootCases, setMootCases] = useState([])
  const [mootApprovals, setMootApprovals] = useState([])
  const [libraryResources, setLibraryResources] = useState([])
  const [libraryApprovals, setLibraryApprovals] = useState([])
  const [libraryFileOpened, setLibraryFileOpened] = useState({})
  const [libraryFileReview, setLibraryFileReview] = useState({})
  const [mootFormOpen, setMootFormOpen] = useState(false)
  const [editingMootCase, setEditingMootCase] = useState(null)
  const [newMootCase, setNewMootCase] = useState({ title: '', summary: '', problem: '', jurisdiction: 'India', sources: '', last_checked_at: '' })
  const [tab, setTab] = useState('overview')
  const [notes, setNotes] = useState({})
  const [submissionQuery, setSubmissionQuery] = useState('')
  const [submissionStatus, setSubmissionStatus] = useState('all')
  const [busyId, setBusyId] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [articleForm, setArticleForm] = useState(false)
  const [editingArticle, setEditingArticle] = useState(null)
  const [newArticle, setNewArticle] = useState({ title: '', summary: '', body: '', sources: '', jurisdiction: '', last_checked_at: '', section: 'journal' })
  const requestGeneration = useRef(0)

  const loadDashboard = useCallback(async () => {
    const generation = ++requestGeneration.current
    if (!supabase || !user) {
      setArticles([]); setArticleRevisions([]); setSubmissions([]); setApprovals([]); setMootCases([])
      setMootApprovals([]); setLibraryResources([]); setLibraryApprovals([]); setLibraryFileOpened({}); setLibraryFileReview({})
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const [articleResult, submissionResult, approvalResult, mootResult, mootApprovalResult, libraryResult, libraryApprovalResult, revisionResult] = await Promise.all([
        supabase.from('articles').select('id,title,slug,summary,body,sources,jurisdiction,last_checked_at,section,status,content_version,published_at,created_at').order('updated_at', { ascending: false }),
        supabase.from('submissions').select('id,title,abstract,content,section,status,reviewer_notes,created_at,author_id').order('created_at', { ascending: false }),
        supabase.from('publication_approvals').select('id,article_id,founder_id,article_version,decision,note,created_at'),
        supabase.from('moot_cases').select('id,title,summary,problem,jurisdiction,sources,last_checked_at,status,content_version,published_at,created_at').order('created_at', { ascending: false }),
        supabase.from('moot_case_approvals').select('id,moot_case_id,founder_id,case_version,decision,note,created_at'),
        supabase.from('library_resources').select('id,title,description,category,resource_type,jurisdiction,file_name,file_size,storage_path,status,content_version,published_at,created_at,created_by').order('created_at', { ascending: false }),
        supabase.from('library_resource_approvals').select('id,resource_id,founder_id,resource_version,decision,file_reviewed,note,created_at'),
        supabase.from('article_revisions').select('id,article_id,content_version,title,slug,summary,body,sources,jurisdiction,last_checked_at,section,status,published_at,edited_by,created_at').order('created_at', { ascending: false }).limit(100),
      ])
      if (generation !== requestGeneration.current) return
      const error = articleResult.error || submissionResult.error || approvalResult.error || mootResult.error || mootApprovalResult.error || libraryResult.error || libraryApprovalResult.error || revisionResult.error
      if (error) throw error
      setArticles(articleResult.data || [])
      setArticleRevisions(revisionResult.data || [])
      setSubmissions(submissionResult.data || [])
      setApprovals(approvalResult.data || [])
      setMootCases(mootResult.data || [])
      setMootApprovals(mootApprovalResult.data || [])
      setLibraryResources(libraryResult.data || [])
      setLibraryApprovals(libraryApprovalResult.data || [])
    } catch (error) {
      if (generation === requestGeneration.current) setMessage('The founder workspace could not refresh: ' + (error?.message || 'Please try again.'))
    } finally {
      if (generation === requestGeneration.current) setLoading(false)
    }
  }, [supabase, user])

  useEffect(() => {
    loadDashboard()
    return () => { requestGeneration.current += 1 }
  }, [loadDashboard])

  useEffect(() => {
    setLibraryFileOpened({})
    setLibraryFileReview({})
  }, [user?.id, profile?.role])

  if (!user || profile?.role !== 'founder') {
    return <section className="founder-dashboard" data-reveal><div className="fd-denied"><ShieldCheck size={30}/><h2>Founder access required</h2><p>This workspace is reserved for the three Clarion founders.</p></div></section>
  }

  const currentApprovals = (article) => approvals.filter(item => item.article_id === article.id && item.article_version === article.content_version)
  const currentArticleRevisions = (article) => articleRevisions.filter(item => item.article_id === article.id)
  const approvedCount = (article) => currentApprovals(article).filter(item => item.decision === 'approve').length
  const pendingArticles = articles.filter(article => article.status === 'in_review' || article.status === 'draft')
  const pendingSubmissions = submissions.filter(item => ['submitted', 'under_review'].includes(item.status))
  const filteredSubmissions = submissions.filter(item => {
    const query = submissionQuery.trim().toLowerCase()
    const matchesQuery = !query || [item.title, item.content, item.section, item.reviewer_notes].some(value => (value || '').toLowerCase().includes(query))
    return matchesQuery && (submissionStatus === 'all' || item.status === submissionStatus)
  })
  const reviewDueItems = [...articles.filter(item => item.status === 'published' && isSourceReviewDue(item)), ...mootCases.filter(item => item.status === 'published' && isSourceReviewDue(item))]

  async function restoreArticleRevision(article, revision) {
    if (!window.confirm(`Restore version ${revision.content_version} as a new current version? The current content will be preserved in history and all publication approvals will need to be recorded again.`)) return
    setBusyId(article.id)
    try {
      const { error } = await supabase.from('articles').update({
        title: revision.title,
        slug: revision.slug,
        summary: revision.summary,
        body: revision.body,
        sources: revision.sources,
        jurisdiction: revision.jurisdiction,
        last_checked_at: revision.last_checked_at,
        section: revision.section,
        status: 'draft',
      }).eq('id', article.id)
      if (error) throw error
      setMessage('Previous content restored as a new version. The approval process has restarted.')
      await loadDashboard()
    } catch (error) {
      setMessage(error?.message || 'The previous version could not be restored.')
    } finally {
      setBusyId('')
    }
  }

  async function recordDecision(article, decision) {
    setBusyId(article.id)
    setMessage('')
    try {
      const { error } = await supabase.from('publication_approvals').upsert({
        article_id: article.id,
        founder_id: user.id,
        article_version: article.content_version,
        decision,
        note: notes[article.id] || null,
      }, { onConflict: 'article_id,founder_id,article_version' })
      if (error) throw error
      setMessage(decision === 'approve' ? 'Your approval has been recorded for this version.' : 'Your request for changes has been recorded.')
      await loadDashboard()
    } catch (error) {
      setMessage(error?.message || 'Your decision could not be saved. Please try again.')
    } finally {
      setBusyId('')
    }
  }

  async function publishArticle(article) {
    setBusyId(article.id)
    setMessage('')
    try {
      const { error } = await supabase.from('articles').update({ status: 'published' }).eq('id', article.id)
      if (error) throw error
      setMessage('Article published. The database confirmed all three founder approvals.')
      await loadDashboard()
    } catch (error) {
      setMessage(error?.message || 'Publication was blocked. Check that all three founders approved this exact version.')
    } finally {
      setBusyId('')
    }
  }

  function openArticleEditor(article = null) {
    setEditingArticle(article)
    setNewArticle(article ? {
      title: article.title || '',
      summary: article.summary || '',
      body: article.body || '',
      sources: formatSourceLines(article.sources),
      jurisdiction: article.jurisdiction || '',
      last_checked_at: article.last_checked_at || '',
      section: article.section || 'journal',
    } : { title: '', summary: '', body: '', sources: '', jurisdiction: '', last_checked_at: '', section: 'journal' })
    setArticleForm(true)
  }

  async function createArticle(event) {
    event.preventDefault()
    const title = newArticle.title.trim()
    if (title.length < 3 || title.length > 160 || newArticle.summary.trim().length > 500 || newArticle.body.trim().length > 30000) {
      setMessage('Check the article title, summary and body lengths before saving.')
      return
    }
    if (newArticle.jurisdiction.trim().length < 2 || !newArticle.last_checked_at) {
      setMessage('Add the article jurisdiction and the date its sources were last checked.')
      return
    }
    let sources
    try {
      sources = parseSourceLines(newArticle.sources)
    } catch (error) {
      setMessage(error?.message || 'Check the source URLs and try again.')
      return
    }
    setBusyId('new-article')
    const slugBase = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 180) || 'article'
    const slug = editingArticle && title === editingArticle.title ? editingArticle.slug : `${slugBase}-${Date.now().toString().slice(-6)}`
    try {
      const payload = {
        title,
        slug,
        summary: newArticle.summary.trim(),
        body: newArticle.body.trim(),
        sources,
        jurisdiction: newArticle.jurisdiction.trim(),
        last_checked_at: newArticle.last_checked_at,
        section: newArticle.section,
        status: editingArticle?.status === 'published' ? 'published' : 'in_review',
      }
      const result = editingArticle
        ? await supabase.from('articles').update(payload).eq('id', editingArticle.id)
        : await supabase.from('articles').insert({ ...payload, author_id: user.id })
      if (result.error) throw result.error
      setMessage(editingArticle ? 'Article saved. Any content change creates a new version and requires fresh approvals.' : 'Article draft created in the approval queue.')
      setNewArticle({ title: '', summary: '', body: '', sources: '', jurisdiction: '', last_checked_at: '', section: 'journal' })
      setEditingArticle(null)
      setArticleForm(false)
      await loadDashboard()
    } catch (error) {
      setMessage(error?.message || 'The article could not be added to review.')
    } finally {
      setBusyId('')
    }
  }

  const currentMootApprovals = (item) => mootApprovals.filter(vote => vote.moot_case_id === item.id && vote.case_version === item.content_version)
  const mootApprovedCount = (item) => currentMootApprovals(item).filter(vote => vote.decision === 'approve').length
  const currentLibraryApprovals = (item) => libraryApprovals.filter(vote => vote.resource_id === item.id && vote.resource_version === item.content_version)
  const libraryApprovedCount = (item) => currentLibraryApprovals(item).filter(vote => vote.decision === 'approve' && vote.file_reviewed === true).length

  function openMootEditor(item = null) {
    setEditingMootCase(item)
    setNewMootCase(item ? {
      title: item.title || '',
      summary: item.summary || '',
      problem: item.problem || '',
      jurisdiction: item.jurisdiction || 'India',
      sources: formatSourceLines(item.sources),
      last_checked_at: item.last_checked_at || '',
    } : { title: '', summary: '', problem: '', jurisdiction: 'India', sources: '', last_checked_at: '' })
    setMootFormOpen(true)
  }

  async function saveMootCase(event) {
    event.preventDefault()
    if (!newMootCase.last_checked_at || newMootCase.jurisdiction.trim().length < 2) {
      setMessage('Add a jurisdiction and source-check date.')
      return
    }
    let sources
    try {
      sources = parseSourceLines(newMootCase.sources)
    } catch (error) {
      setMessage(error?.message || 'Check the source URLs and try again.')
      return
    }
    setBusyId('moot-case')
    try {
      const payload = {
        title: newMootCase.title.trim(),
        summary: newMootCase.summary.trim(),
        problem: newMootCase.problem.trim(),
        jurisdiction: newMootCase.jurisdiction.trim(),
        sources,
        last_checked_at: newMootCase.last_checked_at,
        status: 'draft',
      }
      const result = editingMootCase
        ? await supabase.from('moot_cases').update(payload).eq('id', editingMootCase.id)
        : await supabase.from('moot_cases').insert(payload)
      if (result.error) throw result.error
      setMootFormOpen(false)
      setEditingMootCase(null)
      setNewMootCase({ title: '', summary: '', problem: '', jurisdiction: 'India', sources: '', last_checked_at: '' })
      setMessage(editingMootCase ? 'Moot Court draft updated. Previous approvals no longer apply to this version.' : 'Moot Court draft saved. All three founders must approve it before publication.')
      await loadDashboard()
    } catch (error) {
      setMessage(error?.message || 'The Moot Court draft could not be saved.')
    } finally {
      setBusyId('')
    }
  }

  async function recordMootDecision(item, decision) {
    setBusyId(item.id)
    try {
      const { error } = await supabase.from('moot_case_approvals').upsert({
        moot_case_id: item.id,
        founder_id: user.id,
        case_version: item.content_version,
        decision,
        note: notes['moot-' + item.id] || null,
      }, { onConflict: 'moot_case_id,founder_id,case_version' })
      if (error) throw error
      setMessage(decision === 'approve' ? 'Your approval has been recorded for this Moot Court version.' : 'Your request for changes has been recorded.')
      await loadDashboard()
    } catch (error) {
      setMessage(error?.message || 'Your Moot Court decision could not be saved.')
    } finally {
      setBusyId('')
    }
  }

  async function publishMootCase(item) {
    setBusyId(item.id)
    try {
      const { error } = await supabase.from('moot_cases').update({ status: 'published' }).eq('id', item.id)
      if (error) throw error
      setMessage('Moot Court exercise published after all three founder approvals.')
      await loadDashboard()
    } catch (error) {
      setMessage(error?.message || 'Publication is blocked until all three founders approve the current version.')
    } finally {
      setBusyId('')
    }
  }

  async function openLibraryFile(item) {
    const tab = window.open('about:blank', '_blank')
    if (!tab) {
      setMessage('Your browser blocked the document tab. Allow pop-ups for Clarion and try again.')
      return
    }
    try {
      const { data, error } = await supabase.storage.from('clarion-library').createSignedUrl(item.storage_path, 60)
      if (error) throw error
      tab.opener = null
      tab.location.href = data.signedUrl
      const reviewKey = `${item.id}:${item.content_version}`
      setLibraryFileOpened(current => ({ ...current, [reviewKey]: true }))
    } catch (error) {
      tab.close()
      setMessage(error?.message || 'The Library document could not be opened.')
    }
  }

  async function recordLibraryDecision(item, decision) {
    const reviewKey = `${item.id}:${item.content_version}`
    if (decision === 'approve' && (!libraryFileOpened[reviewKey] || !libraryFileReview[reviewKey])) {
      setMessage('Open the current document and confirm its manual review before approving this Library version.')
      return
    }
    setBusyId(item.id)
    try {
      const { error } = await supabase.from('library_resource_approvals').upsert({
        resource_id: item.id,
        founder_id: user.id,
        resource_version: item.content_version,
        decision,
        file_reviewed: decision === 'approve',
        note: notes['library-' + item.id] || null,
      }, { onConflict: 'resource_id,founder_id,resource_version' })
      if (error) throw error
      setMessage(decision === 'approve' ? 'Your approval has been recorded for this Library version.' : 'Your request for changes has been recorded.')
      await loadDashboard()
    } catch (error) {
      setMessage(error?.message || 'Your Library decision could not be saved.')
    } finally {
      setBusyId('')
    }
  }

  async function publishLibraryResource(item) {
    setBusyId(item.id)
    try {
      const { error } = await supabase.from('library_resources').update({ status: 'published' }).eq('id', item.id)
      if (error) throw error
      setMessage('Library resource published after all three founder approvals.')
      await loadDashboard()
    } catch (error) {
      setMessage(error?.message || 'Publication is blocked until all three founders approve the current version.')
    } finally {
      setBusyId('')
    }
  }

  async function saveSubmissionNotes(submission) {
    setBusyId(submission.id)
    try {
      const { data: updated, error } = await supabase.from('submissions').update({
        reviewer_notes: notes[submission.id] ?? submission.reviewer_notes ?? null,
        updated_at: new Date().toISOString(),
      }).eq('id', submission.id).select('id').single()
      if (error) throw error
      if (!updated) throw new Error('The database did not confirm the notes update. Check founder permissions and refresh.')
      setMessage('Editorial notes saved.')
      await loadDashboard()
    } catch (error) {
      setMessage(error?.message || 'Editorial notes could not be saved.')
    } finally {
      setBusyId('')
    }
  }

  async function updateSubmission(submission, status) {
    setBusyId(submission.id)
    try {
      const { data: updated, error } = await supabase.from('submissions').update({
        status,
        reviewer_notes: notes[submission.id] ?? submission.reviewer_notes ?? null,
        updated_at: new Date().toISOString(),
      }).eq('id', submission.id).select('id,status').single()
      if (error) throw error
      if (!updated || updated.status !== status) throw new Error('The database did not confirm the requested status change. Check founder permissions and refresh.')
      setMessage(`Submission marked ${status.replace('_', ' ')}.`)
      await loadDashboard()
    } catch (error) {
      setMessage(error?.message || 'Submission status could not be updated.')
    } finally {
      setBusyId('')
    }
  }

  async function copySubmission(submission) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard access is unavailable in this browser.')
      await navigator.clipboard.writeText(submission.content || '')
      setMessage('Submission text copied.')
    } catch (error) {
      setMessage(error?.message || 'Submission text could not be copied. You can still select and copy it from the reader.')
    }
  }

  return <section className="founder-dashboard" data-reveal>
    <div className="fd-heading">
      <div><span className="fd-eyebrow">CLARION / INTERNAL WORKSPACE</span><h1>Founder Dashboard</h1><p>Publication oversight and editorial operations.</p></div>
      <button className="fd-refresh" onClick={loadDashboard} disabled={loading}><RefreshCw size={15}/> Refresh</button>
    </div>
    <div className="fd-rule"><ShieldCheck size={17}/> Three-founder publication rule: every article, Moot Court exercise and Library resource requires approval from all three founders for its current version.</div>
    {reviewDueItems.length > 0 && <details className="fd-review-reminder"><summary>{reviewDueItems.length} published resource{reviewDueItems.length===1?'':'s'} due for a source re-check</summary><p>Default reminder interval: 90 days. This is an editorial reminder, not a statement that a source has become invalid.</p><ul>{reviewDueItems.map(item => <li key={item.id}><strong>{item.title}</strong><span>{item.last_checked_at ? `Last checked ${item.last_checked_at}` : 'No source-check date recorded'}</span></li>)}</ul></details>}
    <div className="fd-stats" data-reveal>
      <div><span>IN REVIEW</span><strong>{pendingArticles.length}</strong></div>
      <div><span>NEW SUBMISSIONS</span><strong>{pendingSubmissions.length}</strong></div>
      <div><span>PUBLISHED</span><strong>{articles.filter(a => a.status === 'published').length}</strong></div>
    </div>
    <div className="fd-tabs">
      {['overview','articles','submissions','moot-cases','library'].map(item => <button key={item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)}>{item === 'moot-cases' ? 'Moot Court' : item === 'library' ? 'Library' : item[0].toUpperCase()+item.slice(1)}</button>)}
    </div>
    {message && <div className="fd-message" role="status">{message}</div>}
    {loading ? <p className="fd-empty">Loading the founder workspace…</p> : <>
      {tab === 'overview' && <div className="fd-overview">
        <div><h2>Publication status</h2><p>Articles awaiting review, approval or publication.</p></div>
        {pendingArticles.slice(0,5).map(article => <article className="fd-row" key={article.id}><div><span className="fd-tag">{article.section.replaceAll('-', ' ')}</span><h3>{article.title}</h3><p>Version {article.content_version} · {approvedCount(article)}/3 founder approvals</p></div><span className="fd-status">{article.status.replace('_',' ')}</span></article>)}
        {!pendingArticles.length && <p className="fd-empty">No articles are waiting for review.</p>}
      </div>}
      {tab === 'articles' && <div className="fd-list">
        <div className="fd-create-bar"><div><h2>Article workspace</h2><p>Create a draft, then collect all three founder decisions.</p></div><button onClick={() => articleForm ? (setArticleForm(false),setEditingArticle(null)) : openArticleEditor()}>{articleForm ? 'Close form' : 'Create article'}</button></div>
        {articleForm && <form className="fd-new-article" onSubmit={createArticle}>
          <input required minLength={3} maxLength={160} value={newArticle.title} onChange={e => setNewArticle(current => ({...current,title:e.target.value}))} placeholder="Article title"/>
          <select value={newArticle.section} onChange={e => setNewArticle(current => ({...current,section:e.target.value}))}>{sections.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select>
          <textarea required maxLength={500} value={newArticle.summary} onChange={e => setNewArticle(current => ({...current,summary:e.target.value}))} placeholder="Short summary"/>
          <input required minLength={2} maxLength={100} value={newArticle.jurisdiction} onChange={e => setNewArticle(current => ({...current,jurisdiction:e.target.value}))} placeholder="Jurisdiction (e.g. India, England and Wales)"/>
          <label className="fd-date-field">Sources last checked<input required type="date" value={newArticle.last_checked_at} onChange={e => setNewArticle(current => ({...current,last_checked_at:e.target.value}))}/></label>
          <textarea required maxLength={30000} rows="8" value={newArticle.body} onChange={e => setNewArticle(current => ({...current,body:e.target.value}))} placeholder="Full article text"/>
          <textarea required maxLength={40960} rows="4" value={newArticle.sources} onChange={e => setNewArticle(current => ({...current,sources:e.target.value}))} placeholder="Source URLs — one official or reliable link per line"/>
          <small>Verify each source, jurisdiction and publication date before submitting. Public release still requires all three founder approvals.</small>
          <button disabled={busyId === 'new-article'}>{busyId === 'new-article' ? 'Saving…' : editingArticle ? 'Save revised version for review' : 'Save draft for review'}</button>
        </form>}
        {articles.map(article => {
          const votes = currentApprovals(article)
          const myVote = votes.find(vote => vote.founder_id === user.id)
          const allApproved = votes.filter(vote => vote.decision === 'approve').length === 3
          return <article className="fd-article" data-reveal key={article.id}>
            <div className="fd-article-head"><div><span className="fd-tag">{article.section.replaceAll('-', ' ')}</span><h2>{article.title}</h2><p>Version {article.content_version} · {article.status.replace('_',' ')} · {article.jurisdiction} · sources checked {article.last_checked_at || 'not recorded'}</p></div><span className="fd-votes">{votes.filter(v => v.decision === 'approve').length}/3 approvals</span></div>
            <p className="fd-summary">{article.summary}</p>
            <div className="fd-actions-inline"><button type="button" onClick={() => openArticleEditor(article)}>Edit article</button></div>
            <details className="fd-history"><summary>Version history ({currentArticleRevisions(article).length})</summary>
              {currentArticleRevisions(article).length ? currentArticleRevisions(article).map(revision => <details className="fd-history-version" key={revision.id}>
                <summary>Version {revision.content_version} · {new Date(revision.created_at).toLocaleDateString()} · {revision.status.replace('_',' ')}</summary>
                <h3>{revision.title}</h3><p>{revision.summary}</p><div className="fd-history-body">{revision.body}</div>
                <button type="button" disabled={busyId===article.id} onClick={() => restoreArticleRevision(article,revision)}>Restore as a new version</button>
              </details>) : <p>No previous versions have been recorded yet.</p>}
            </details>
            {!!article.sources?.length && <div className="fd-source-links"><span>VERIFIABLE SOURCES</span>{article.sources.map((source,index)=>{const url=typeof source==='string'?source:source?.url;return /^https?:\/\//i.test(url||'')?<a key={index} href={url} target="_blank" rel="noopener noreferrer">Source {index+1}</a>:null})}</div>}
            <div className="fd-vote-list">{[0,1,2].map((index) => {
              const vote = votes[index]
              return <span key={index} className={vote?.decision === 'approve' ? 'approved' : vote?.decision === 'request_changes' ? 'changes' : ''}>{vote?.decision === 'approve' ? <Check size={13}/> : vote?.decision === 'request_changes' ? <XCircle size={13}/> : <Clock3 size={13}/>} {vote ? (vote.founder_id === user.id ? 'Your decision' : 'Founder decision recorded') : 'Awaiting founder'}</span>
            })}</div>
            {article.status !== 'published' && <div className="fd-actions">
              <textarea value={notes[article.id] || ''} onChange={e => setNotes(current => ({...current, [article.id]:e.target.value}))} placeholder="Optional editorial note or requested changes"/>
              <div><button className="fd-approve" disabled={busyId === article.id || myVote?.decision === 'approve'} onClick={() => recordDecision(article, 'approve')}><Check size={14}/> Approve this version</button><button className="fd-request" disabled={busyId === article.id} onClick={() => recordDecision(article, 'request_changes')}><XCircle size={14}/> Request changes</button></div>
              <button className="fd-publish" disabled={!allApproved || busyId === article.id} onClick={() => publishArticle(article)}>Publish after all 3 approvals</button>
              {!allApproved && <small>Publishing unlocks only after all three founders approve version {article.content_version}.</small>}
            </div>}
          </article>
        })}
        {!articles.length && <p className="fd-empty">No articles have been created yet.</p>}
      </div>}
      {tab === 'moot-cases' && <div className="fd-list">
        <div className="fd-create-bar"><div><h2>Moot Court workspace</h2><p>Prepare a draft exercise. All three founders must approve the same version before it can be published.</p></div><button onClick={() => openMootEditor()}>{mootFormOpen ? 'New draft' : 'Create exercise'}</button></div>
        {mootFormOpen && <form className="fd-new-article" onSubmit={saveMootCase}>
          <input required maxLength={140} value={newMootCase.title} onChange={e => setNewMootCase(current => ({...current,title:e.target.value}))} placeholder="Exercise title"/>
          <input required maxLength={180} value={newMootCase.jurisdiction} onChange={e => setNewMootCase(current => ({...current,jurisdiction:e.target.value}))} placeholder="Jurisdiction"/>
          <label className="fd-date-field">Sources last checked<input required type="date" value={newMootCase.last_checked_at} onChange={e => setNewMootCase(current => ({...current,last_checked_at:e.target.value}))}/></label>
          <textarea required value={newMootCase.summary} onChange={e => setNewMootCase(current => ({...current,summary:e.target.value}))} placeholder="Short summary"/>
          <textarea required rows="8" value={newMootCase.problem} onChange={e => setNewMootCase(current => ({...current,problem:e.target.value}))} placeholder="Full educational problem and instructions"/>
          <textarea required rows="4" value={newMootCase.sources} onChange={e => setNewMootCase(current => ({...current,sources:e.target.value}))} placeholder="Official source URLs — one per line"/>
          <div className="fd-actions-inline"><button disabled={busyId === 'moot-case'}>{busyId === 'moot-case' ? 'Saving…' : editingMootCase ? 'Save new draft version' : 'Save as draft'}</button><button type="button" onClick={() => {setMootFormOpen(false);setEditingMootCase(null)}}>Cancel</button></div>
        </form>}
        {mootCases.map(item => {
          const votes = currentMootApprovals(item)
          const mine = votes.find(vote => vote.founder_id === user.id)
          const approved = votes.filter(vote => vote.decision === 'approve').length === 3
          return <article className="fd-article" data-reveal key={item.id}>
            <div className="fd-article-head"><div><span className="fd-tag">MOOT COURT · {item.status.toUpperCase()}</span><h2>{item.title}</h2><p>Version {item.content_version} · {item.jurisdiction} · sources checked {item.last_checked_at || 'not recorded'}</p></div><span className="fd-votes">{approved ? '3/3 approved' : mootApprovedCount(item)+'/3 approvals'}</span></div>
            <p className="fd-summary">{item.summary}</p>
            <details className="fd-moot-preview"><summary>Preview educational problem</summary><p>{item.problem}</p></details>
            {!!item.sources?.length && <div className="fd-source-links"><span>SOURCES</span>{item.sources.map((source,index)=>{const url=typeof source==='string'?source:source?.url;return /^https?:\/\//i.test(url||'')?<a key={index} href={url} target="_blank" rel="noopener noreferrer">Source {index+1}</a>:null})}</div>}
            {item.status !== 'published' && <div className="fd-actions">
              <textarea value={notes['moot-' + item.id] || ''} onChange={e => setNotes(current => ({...current,['moot-' + item.id]:e.target.value}))} placeholder="Optional review note"/>
              <div><button className="fd-approve" disabled={busyId===item.id || mine?.decision==='approve'} onClick={()=>recordMootDecision(item,'approve')}><Check size={14}/> Approve this version</button><button className="fd-request" disabled={busyId===item.id} onClick={()=>recordMootDecision(item,'request_changes')}><XCircle size={14}/> Request changes</button></div>
              <button className="fd-publish" disabled={!approved || busyId===item.id} onClick={()=>publishMootCase(item)}>Publish after all 3 approvals</button>
              {!approved && <small>Publishing unlocks only after all three founders approve version {item.content_version}.</small>}
              <button className="fd-request" type="button" disabled={busyId===item.id} onClick={()=>openMootEditor(item)}>Edit draft</button>
            </div>}
            {item.status==='published' && <div className="fd-message">Published · {item.published_at ? new Date(item.published_at).toLocaleDateString() : 'date recorded by database'} <button type="button" onClick={() => openMootEditor(item)}>Prepare revised version</button></div>}
          </article>
        })}
        {!mootCases.length && <p className="fd-empty">No Moot Court exercises have been created yet.</p>}
      </div>}
      {tab === 'library' && <div className="fd-list">
        <div className="fd-create-bar"><div><h2>Library publication queue</h2><p>Editors can upload private drafts. Public access requires three founder approvals for the exact current version.</p></div><span className="fd-tag">{libraryResources.filter(item=>item.status==='draft').length} DRAFTS</span></div>
        {libraryResources.map(item => {
          const votes = currentLibraryApprovals(item)
          const mine = votes.find(vote => vote.founder_id === user.id)
          const approved = libraryApprovedCount(item) === 3
          const reviewKey = `${item.id}:${item.content_version}`
          const mineReviewed = mine?.decision === 'approve' && mine?.file_reviewed === true
          return <article className="fd-article" data-reveal key={item.id}>
            <div className="fd-article-head"><div><span className="fd-tag">LIBRARY · {item.status.toUpperCase()}</span><h2>{item.title}</h2><p>Version {item.content_version} · {item.category} · {item.jurisdiction} · {item.file_name}</p></div><span className="fd-votes">{libraryApprovedCount(item)}/3 approvals</span></div>
            <p className="fd-summary">{item.description || 'No description provided.'}</p>
            <div className="fd-source-links"><span>DOCUMENT</span><button type="button" onClick={() => openLibraryFile(item)}>Open document · {item.file_name}</button></div>
            <div className="fd-vote-list">{[0,1,2].map(index => {
              const vote = votes[index]
              const approvedVote = vote?.decision === 'approve' && vote?.file_reviewed === true
              const incompleteVote = vote?.decision === 'approve' && vote?.file_reviewed !== true
              return <span key={index} className={approvedVote ? 'approved' : vote?.decision === 'request_changes' || incompleteVote ? 'changes' : ''}>{approvedVote ? <Check size={13}/> : vote?.decision === 'request_changes' ? <XCircle size={13}/> : <Clock3 size={13}/>} {approvedVote ? (vote.founder_id === user.id ? 'Your file review recorded' : 'Founder file review recorded') : incompleteVote ? 'File review incomplete' : vote?.decision === 'request_changes' ? 'Changes requested' : 'Awaiting founder'}</span>
            })}</div>
            {item.status !== 'published' && <div className="fd-actions">
              <div className="fd-file-review">
                <label><input type="checkbox" checked={!!libraryFileReview[reviewKey]} disabled={!libraryFileOpened[reviewKey] || busyId === item.id || mineReviewed} onChange={e => setLibraryFileReview(current => ({...current, [reviewKey]:e.target.checked}))}/><span><strong>Manual file review</strong> I opened this exact version and checked its contents and source for appropriateness. This is a human review, not an antivirus scan.</span></label>
                {!libraryFileOpened[reviewKey] && <small>Open the current document above before confirming your review.</small>}
              </div>
              <textarea value={notes['library-' + item.id] || ''} onChange={e => setNotes(current => ({...current, ['library-' + item.id]:e.target.value}))} placeholder="Optional review note or requested changes"/>
              <div><button className="fd-approve" disabled={busyId === item.id || mineReviewed || !libraryFileOpened[reviewKey] || !libraryFileReview[reviewKey]} onClick={() => recordLibraryDecision(item, 'approve')}><Check size={14}/> Approve this version</button><button className="fd-request" disabled={busyId === item.id} onClick={() => recordLibraryDecision(item, 'request_changes')}><XCircle size={14}/> Request changes</button></div>
              <button className="fd-publish" disabled={!approved || busyId === item.id} onClick={() => publishLibraryResource(item)}>Publish after all 3 approvals</button>
              {!approved && <small>Publishing unlocks only after all three founders approve version {item.content_version}.</small>}
            </div>}
            {item.status === 'published' && <div className="fd-message">Published · {item.published_at ? new Date(item.published_at).toLocaleDateString() : 'date recorded by database'}</div>}
          </article>
        })}
        {!libraryResources.length && <p className="fd-empty">No Library resources have been uploaded yet.</p>}
      </div>}
      {tab === 'submissions' && <div className="fd-list">
        <div className="fd-submission-toolbar">
          <label>Search submissions<input type="search" value={submissionQuery} onChange={event => setSubmissionQuery(event.target.value)} placeholder="Search title, text, section or notes"/></label>
          <label>Review status<select value={submissionStatus} onChange={event => setSubmissionStatus(event.target.value)}><option value="all">All statuses</option><option value="submitted">New</option><option value="under_review">Under review</option><option value="accepted">Accepted</option><option value="rejected">Declined</option></select></label>
          <span>{filteredSubmissions.length} of {submissions.length} submissions</span>
        </div>
        {filteredSubmissions.map(submission => <article className="fd-submission" data-reveal key={submission.id}>
          <div><span className="fd-tag">{sections.find(([value]) => value === submission.section)?.[1] || submission.section}</span><h2>{submission.title}</h2><p>{submission.abstract || 'No abstract supplied.'}</p><small>Received {new Date(submission.created_at).toLocaleDateString()} · <strong>{submission.status.replace('_',' ')}</strong> · {(submission.content || '').trim().split(/\s+/).filter(Boolean).length} words</small></div>
          <details className="fd-submission-full">
            <summary>Read full written submission</summary>
            <div className="fd-submission-content">{submission.content || 'No written content supplied.'}</div>
          </details>
          <div className="fd-submission-tools"><button type="button" onClick={() => copySubmission(submission)}>Copy submission text</button></div>
          <label className="fd-review-notes">Editorial feedback<textarea value={notes[submission.id] ?? submission.reviewer_notes ?? ''} onChange={e => setNotes(current => ({...current, [submission.id]:e.target.value}))} placeholder="Private reviewer notes (optional)"/></label>
          <div className="fd-actions-inline">
            <button disabled={busyId === submission.id} onClick={() => saveSubmissionNotes(submission)}>{busyId === submission.id ? 'Saving…' : 'Save notes'}</button>
            <button disabled={busyId === submission.id || submission.status === 'under_review'} onClick={() => updateSubmission(submission,'under_review')}>Mark under review</button>
            <button disabled={busyId === submission.id || submission.status === 'accepted'} onClick={() => updateSubmission(submission,'accepted')}>Accept</button>
            <button disabled={busyId === submission.id || submission.status === 'rejected'} onClick={() => updateSubmission(submission,'rejected')}>Decline</button>
          </div>
        </article>)}
        {!submissions.length && <p className="fd-empty">No submissions have arrived yet.</p>}
        {!!submissions.length && !filteredSubmissions.length && <p className="fd-empty">No submissions match those filters.</p>}
      </div>}
    </>}
  </section>
}
