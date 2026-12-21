import { useCallback, useEffect, useState } from 'react'
import { Check, Clock3, FileText, RefreshCw, ShieldCheck, XCircle } from 'lucide-react'
import './FounderDashboard.css'

const sections = [
  ['journal', 'The Clarion Journal'],
  ['case-files', 'Case Files'],
  ['world-affairs', 'World Affairs'],
  ['know-your-rights', 'Know Your Rights'],
  ['juris-guide', 'The Juris Guide'],
]

export default function FounderDashboard({ supabase, user, profile }) {
  const [articles, setArticles] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [approvals, setApprovals] = useState([])
  const [tab, setTab] = useState('overview')
  const [notes, setNotes] = useState({})
  const [busyId, setBusyId] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [articleForm, setArticleForm] = useState(false)
  const [newArticle, setNewArticle] = useState({ title: '', summary: '', body: '', sources: '', jurisdiction: '', last_checked_at: '', section: 'journal' })

  const loadDashboard = useCallback(async () => {
    if (!supabase || !user) { setLoading(false); return }
    setLoading(true)
    try {
      const [articleResult, submissionResult, approvalResult] = await Promise.all([
        supabase.from('articles').select('id,title,slug,summary,body,sources,jurisdiction,last_checked_at,section,status,content_version,published_at,created_at').order('updated_at', { ascending: false }),
        supabase.from('submissions').select('id,title,abstract,content,section,status,reviewer_notes,created_at,author_id').order('created_at', { ascending: false }),
        supabase.from('publication_approvals').select('id,article_id,founder_id,article_version,decision,note,created_at'),
      ])
      const error = articleResult.error || submissionResult.error || approvalResult.error
      if (error) throw error
      setArticles(articleResult.data || [])
      setSubmissions(submissionResult.data || [])
      setApprovals(approvalResult.data || [])
      setMessage('')
    } catch (error) {
      setMessage('The founder workspace could not refresh: ' + (error?.message || 'Please try again.'))
    } finally {
      setLoading(false)
    }
  }, [supabase, user])

  useEffect(() => { loadDashboard() }, [loadDashboard])

  if (!user || profile?.role !== 'founder') {
    return <section className="founder-dashboard" data-reveal><div className="fd-denied"><ShieldCheck size={30}/><h2>Founder access required</h2><p>This workspace is reserved for the three Clarion founders.</p></div></section>
  }

  const currentApprovals = (article) => approvals.filter(item => item.article_id === article.id && item.article_version === article.content_version)
  const approvedCount = (article) => currentApprovals(article).filter(item => item.decision === 'approve').length
  const pendingArticles = articles.filter(article => article.status === 'in_review' || article.status === 'draft')
  const pendingSubmissions = submissions.filter(item => ['submitted', 'under_review'].includes(item.status))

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
      const { error } = await supabase.from('articles').update({ status: 'published', published_at: new Date().toISOString() }).eq('id', article.id)
      if (error) throw error
      setMessage('Article published. The database confirmed all three founder approvals.')
      await loadDashboard()
    } catch (error) {
      setMessage(error?.message || 'Publication was blocked. Check that all three founders approved this exact version.')
    } finally {
      setBusyId('')
    }
  }

  async function createArticle(event) {
    event.preventDefault()
    const title = newArticle.title.trim()
    if (newArticle.jurisdiction.trim().length < 2 || !newArticle.last_checked_at) {
      setMessage('Add the article jurisdiction and the date its sources were last checked.')
      return
    }
    const sourceLines = newArticle.sources.split(/\r?\n/).map(value => value.trim()).filter(Boolean)
    if (!sourceLines.length) {
      setMessage('Add at least one official or reliable source URL before sending an article for review.')
      return
    }
    let sources
    try {
      sources = sourceLines.map(value => {
        const url = new URL(value)
        if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Only HTTP and HTTPS source links are accepted.')
        return { url: url.toString() }
      })
    } catch (error) {
      setMessage(error?.message || 'Check the source URLs and try again.')
      return
    }
    if (sources.length > 20) {
      setMessage('Add no more than 20 source links.')
      return
    }
    setBusyId('new-article')
    const slugBase = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const slug = `${slugBase}-${Date.now().toString().slice(-6)}`
    try {
      const { error } = await supabase.from('articles').insert({
        title,
        slug,
        summary: newArticle.summary.trim(),
        body: newArticle.body.trim(),
        sources,
        jurisdiction: newArticle.jurisdiction.trim(),
        last_checked_at: newArticle.last_checked_at,
        section: newArticle.section,
        author_id: user.id,
        status: 'in_review',
      })
      if (error) throw error
      setMessage('Article draft created in the approval queue.')
      setNewArticle({ title: '', summary: '', body: '', sources: '', jurisdiction: '', last_checked_at: '', section: 'journal' })
      setArticleForm(false)
      await loadDashboard()
    } catch (error) {
      setMessage(error?.message || 'The article could not be added to review.')
    } finally {
      setBusyId('')
    }
  }

  async function updateSubmission(submission, status) {
    setBusyId(submission.id)
    try {
      const { error } = await supabase.from('submissions').update({
        status,
        reviewer_notes: notes[submission.id] || submission.reviewer_notes || null,
      }).eq('id', submission.id)
      if (error) throw error
      setMessage('Submission status updated.')
      await loadDashboard()
    } catch (error) {
      setMessage(error?.message || 'Submission status could not be updated.')
    } finally {
      setBusyId('')
    }
  }

  return <section className="founder-dashboard" data-reveal>
    <div className="fd-heading">
      <div><span className="fd-eyebrow">CLARION / INTERNAL WORKSPACE</span><h1>Founder Dashboard</h1><p>Publication oversight and editorial operations.</p></div>
      <button className="fd-refresh" onClick={loadDashboard} disabled={loading}><RefreshCw size={15}/> Refresh</button>
    </div>
    <div className="fd-rule"><ShieldCheck size={17}/> Three-founder publication rule: every published article must have three approvals for its current version.</div>
    <div className="fd-stats" data-reveal>
      <div><span>IN REVIEW</span><strong>{pendingArticles.length}</strong></div>
      <div><span>NEW SUBMISSIONS</span><strong>{pendingSubmissions.length}</strong></div>
      <div><span>PUBLISHED</span><strong>{articles.filter(a => a.status === 'published').length}</strong></div>
    </div>
    <div className="fd-tabs">
      {['overview','articles','submissions'].map(item => <button key={item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)}>{item[0].toUpperCase()+item.slice(1)}</button>)}
    </div>
    {message && <div className="fd-message" role="status">{message}</div>}
    {loading ? <p className="fd-empty">Loading the founder workspace…</p> : <>
      {tab === 'overview' && <div className="fd-overview">
        <div><h2>Publication status</h2><p>Articles awaiting review, approval or publication.</p></div>
        {pendingArticles.slice(0,5).map(article => <article className="fd-row" key={article.id}><div><span className="fd-tag">{article.section.replaceAll('-', ' ')}</span><h3>{article.title}</h3><p>Version {article.content_version} · {approvedCount(article)}/3 founder approvals</p></div><span className="fd-status">{article.status.replace('_',' ')}</span></article>)}
        {!pendingArticles.length && <p className="fd-empty">No articles are waiting for review.</p>}
      </div>}
      {tab === 'articles' && <div className="fd-list">
        <div className="fd-create-bar"><div><h2>Article workspace</h2><p>Create a draft, then collect all three founder decisions.</p></div><button onClick={() => setArticleForm(value => !value)}>{articleForm ? 'Close form' : 'Create article'}</button></div>
        {articleForm && <form className="fd-new-article" onSubmit={createArticle}>
          <input required value={newArticle.title} onChange={e => setNewArticle(current => ({...current,title:e.target.value}))} placeholder="Article title"/>
          <select value={newArticle.section} onChange={e => setNewArticle(current => ({...current,section:e.target.value}))}>{sections.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select>
          <textarea required value={newArticle.summary} onChange={e => setNewArticle(current => ({...current,summary:e.target.value}))} placeholder="Short summary"/>
          <input required maxLength={100} value={newArticle.jurisdiction} onChange={e => setNewArticle(current => ({...current,jurisdiction:e.target.value}))} placeholder="Jurisdiction (e.g. India, England and Wales)"/>
          <label className="fd-date-field">Sources last checked<input required type="date" value={newArticle.last_checked_at} onChange={e => setNewArticle(current => ({...current,last_checked_at:e.target.value}))}/></label>
          <textarea required rows="8" value={newArticle.body} onChange={e => setNewArticle(current => ({...current,body:e.target.value}))} placeholder="Full article text"/>
          <textarea required rows="4" value={newArticle.sources} onChange={e => setNewArticle(current => ({...current,sources:e.target.value}))} placeholder="Source URLs — one official or reliable link per line"/>
          <small>Verify each source, jurisdiction and publication date before submitting. Public release still requires all three founder approvals.</small>
          <button disabled={busyId === 'new-article'}>{busyId === 'new-article' ? 'Saving…' : 'Save draft for review'}</button>
        </form>}
        {articles.map(article => {
          const votes = currentApprovals(article)
          const myVote = votes.find(vote => vote.founder_id === user.id)
          const allApproved = votes.filter(vote => vote.decision === 'approve').length === 3
          return <article className="fd-article" data-reveal key={article.id}>
            <div className="fd-article-head"><div><span className="fd-tag">{article.section.replaceAll('-', ' ')}</span><h2>{article.title}</h2><p>Version {article.content_version} · {article.status.replace('_',' ')} · {article.jurisdiction} · sources checked {article.last_checked_at || 'not recorded'}</p></div><span className="fd-votes">{votes.filter(v => v.decision === 'approve').length}/3 approvals</span></div>
            <p className="fd-summary">{article.summary}</p>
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
      {tab === 'submissions' && <div className="fd-list">
        {submissions.map(submission => <article className="fd-submission" data-reveal key={submission.id}>
          <div><span className="fd-tag">{sections.find(([value]) => value === submission.section)?.[1] || submission.section}</span><h2>{submission.title}</h2><p>{submission.abstract || submission.content.slice(0,240)}</p><small>Received {new Date(submission.created_at).toLocaleDateString()} · {submission.status.replace('_',' ')}</small></div>
          <textarea value={notes[submission.id] ?? submission.reviewer_notes ?? ''} onChange={e => setNotes(current => ({...current, [submission.id]:e.target.value}))} placeholder="Editorial feedback (optional)"/>
          <div className="fd-actions-inline">
            <button disabled={busyId === submission.id} onClick={() => updateSubmission(submission,'under_review')}>Mark under review</button>
            <button disabled={busyId === submission.id} onClick={() => updateSubmission(submission,'accepted')}>Accept</button>
            <button disabled={busyId === submission.id} onClick={() => updateSubmission(submission,'rejected')}>Decline</button>
          </div>
        </article>)}
        {!submissions.length && <p className="fd-empty">No submissions have arrived yet.</p>}
      </div>}
    </>}
  </section>
}
