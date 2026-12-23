import { useCallback, useEffect, useRef, useState } from 'react'
import { ShieldCheck, MessageSquare, FileText, Gavel, FolderKanban, Bell, Mail, Flag, RefreshCw, Check, X, Plus, Eye, Clock3, Users, UserRound } from 'lucide-react'
import './AdminConsole.css'
const noop=()=>{}
const emptyData={forum:[],submissions:[],mootSubmissions:[],projects:[],applications:[],announcements:[],reports:[],members:[],inbox:[]}
const tabs=[['overview','Overview',ShieldCheck],['forum','Forum',MessageSquare],['submissions','Submissions',FileText],['moot-submissions','Moot Court',Gavel],['projects','Projects',FolderKanban],['announcements','Announcements',Bell],['reports','Reports',Flag],['members','Member directory',Users],['inbox','Contact inbox',Mail]]
export default function AdminConsole({supabase,user,profile,onNotice=noop}){
 const [tab,setTab]=useState('overview'),[data,setData]=useState({forum:[],submissions:[],mootSubmissions:[],projects:[],applications:[],announcements:[],reports:[],members:[],inbox:[]}),[loading,setLoading]=useState(false),[busy,setBusy]=useState(''),[showComposer,setShowComposer]=useState(false),[announcement,setAnnouncement]=useState({title:'',body:'',audience:'public'}),[submissionQuery,setSubmissionQuery]=useState(''),[submissionStatus,setSubmissionStatus]=useState('all'),[submissionNotes,setSubmissionNotes]=useState({})
 const requestGeneration=useRef(0)
 const refresh=useCallback(async()=>{
  const generation=++requestGeneration.current
  if(!supabase||!user||!['founder','editor'].includes(profile?.role)){setData(emptyData);setLoading(false);return}
  setLoading(true)
  try{
   const calls=[
    supabase.from('forum_posts').select('id,title,body,topic,status,created_at,author_id').order('created_at',{ascending:false}).limit(60),
    supabase.from('submissions').select('id,title,content,section,status,reviewer_notes,created_at,author_id').order('created_at',{ascending:false}).limit(60),
    supabase.from('moot_submissions').select('id,case_id,side,memorial,status,created_at,author_id').order('created_at',{ascending:false}).limit(60),
    supabase.from('community_projects').select('id,title,summary,description,status,skills,created_at,created_by').order('created_at',{ascending:false}).limit(60),
    supabase.from('project_applications').select('id,project_id,applicant_id,note,status,created_at').order('created_at',{ascending:false}).limit(80),
    supabase.from('announcements').select('id,title,body,audience,status,published_at,created_at').order('created_at',{ascending:false}).limit(40),
    supabase.from('forum_reports').select('id,post_id,reporter_id,reason,details,status,created_at').order('created_at',{ascending:false}).limit(80),
    supabase.from('member_cards').select('display_name,bio,interests,portfolio_items,updated_at').eq('visibility','public').order('display_name').limit(100),
    profile?.role==='founder'?supabase.from('contact_messages').select('id,name,email,subject,message,created_at').order('created_at',{ascending:false}).limit(60):Promise.resolve({data:[],error:null})
   ]
   const results=await Promise.all(calls)
   if(generation!==requestGeneration.current)return
   const keys=['forum','submissions','mootSubmissions','projects','applications','announcements','reports','members','inbox']
   const next={}
   results.forEach((result,index)=>{
    next[keys[index]]=result.data||[]
    if(result.error)onNotice(keys[index]+' could not load. Please refresh and try again.')
   })
   setData(next)
  }catch(error){
   if(generation===requestGeneration.current)onNotice('The administration workspace could not load: '+(error?.message||'Unexpected error.'))
  }finally{
   if(generation===requestGeneration.current)setLoading(false)
  }
 },[supabase,user,profile?.role,onNotice])
 useEffect(()=>{
  refresh()
  return ()=>{requestGeneration.current+=1}
 },[refresh])
 async function update(table,id,values,label){
  setBusy(id)
  try{
   const {data:updated,error}=await supabase.from(table).update(values).eq('id',id).select('id').single()
   if(error)throw error
   if(!updated)throw new Error('The database did not confirm this change. Check administrator permissions and refresh.')
   onNotice(label+' updated.')
   await refresh()
  }catch(error){
   onNotice(label+' could not be updated: '+(error?.message||'Please try again.'))
  }finally{
   setBusy('')
  }
 }
 function updateSubmission(item,status){
  return update('submissions',item.id,{status,reviewer_notes:submissionNotes[item.id]??item.reviewer_notes??null,updated_at:new Date().toISOString()},'Submission')
 }
 function saveSubmissionNotes(item){
  return update('submissions',item.id,{reviewer_notes:submissionNotes[item.id]??item.reviewer_notes??null,updated_at:new Date().toISOString()},'Editorial notes')
 }
 async function copySubmission(item){
  try{
   if(!navigator.clipboard?.writeText)throw new Error('Clipboard access is unavailable in this browser.')
   await navigator.clipboard.writeText(item.content||'')
   onNotice('Submission text copied.')
  }catch(error){
   onNotice(error?.message||'Submission text could not be copied. Select the text in the reader instead.')
  }
 }
 async function publish(e){
  e.preventDefault()
  setBusy('announcement')
  try{
   const {error}=await supabase.from('announcements').insert({title:announcement.title.trim(),body:announcement.body.trim(),audience:announcement.audience,status:'published',created_by:user.id,published_at:new Date().toISOString()})
   if(error)throw error
   setAnnouncement({title:'',body:'',audience:'public'})
   setShowComposer(false)
   onNotice('Announcement published.')
   await refresh()
  }catch(error){
   onNotice('Announcement failed: '+(error?.message||'Please try again.'))
  }finally{
   setBusy('')
  }
 }
 const filteredSubmissions=data.submissions.filter(item=>{
  const query=submissionQuery.trim().toLowerCase()
  const matchesQuery=!query||[item.title,item.content,item.section,item.reviewer_notes].some(value=>(value||'').toLowerCase().includes(query))
  return matchesQuery&&(submissionStatus==='all'||item.status===submissionStatus)
 })
 if(!user||!['founder','editor'].includes(profile?.role))return <div className="admin-denied"><ShieldCheck/><h2>Founder workspace</h2><p>This area is restricted to authorised administrators. A member account does not automatically grant administrative access.</p></div>
 const pending=[data.forum.filter(x=>x.status==='hidden').length,data.submissions.filter(x=>['submitted','under_review'].includes(x.status)).length,data.mootSubmissions.filter(x=>x.status==='submitted').length,data.projects.filter(x=>x.status==='proposed').length,data.reports.filter(x=>x.status==='open').length]
 const statLabels=['Forum queue','Submissions','Moot Court','Project proposals','Open reports']
 return <div className="admin-console" data-reveal><div className="admin-heading"><div><span className="admin-kicker">CLARION / ADMINISTRATION</span><h2>Founder <em>workspace.</em></h2><p>Review community activity and keep the organisation organised. Database permissions remain the source of truth.</p></div><button className="admin-refresh" onClick={refresh} disabled={loading}><RefreshCw size={14}/>{loading?'Refreshing':'Refresh'}</button></div>
 <div className="admin-shell"><aside className="admin-sidebar"><span className="admin-kicker">WORKSPACE</span>{tabs.filter(t=>profile.role==='founder'||['overview','forum','submissions','moot-submissions','reports','members'].includes(t[0])).map(([id,label,Icon])=><button key={id} className={tab===id?'active':''} onClick={()=>setTab(id)}><Icon size={15}/>{label}</button>)}</aside><section className="admin-content">
 {tab==='overview'&&<><div className="admin-section-title"><div><span className="admin-kicker">AT A GLANCE</span><h3>Activity overview</h3></div><span className="admin-role">{profile.role}</span></div><div className="admin-stat-grid">{pending.map((n,i)=><article key={statLabels[i]}><span>{statLabels[i]}</span><b>{n}</b></article>)}</div><div className="admin-callout"><Clock3 size={16}/><p>Review member submissions, Moot Court memorials, project proposals and reports. Acceptance does not automatically publish material.</p></div><div className="admin-quick-list"><h4>Recent activity</h4>{[...data.forum.slice(0,2).map(x=>({...x,kind:'Forum post'})),...data.submissions.slice(0,2).map(x=>({...x,kind:'Submission'}))].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).slice(0,4).map(x=><div key={x.id}><span>{x.kind}</span><b>{x.title}</b><small>{x.status} · {new Date(x.created_at).toLocaleDateString()}</small></div>)}</div></>}
 {tab==='forum'&&<><div className="admin-section-title"><div><span className="admin-kicker">COMMUNITY SAFETY</span><h3>Forum moderation</h3></div></div><div className="admin-list">{data.forum.map(x=><article data-reveal key={x.id}><div className="admin-item-meta"><span>{x.topic||'General discussion'}</span><span className={'admin-status '+x.status}>{x.status}</span></div><h4>{x.title}</h4><p>{x.body}</p><small>{new Date(x.created_at).toLocaleString()} · Member {x.author_id.slice(0,8)}</small><div className="admin-actions">{x.status!=='visible'&&<button onClick={()=>update('forum_posts',x.id,{status:'visible'},'Post')} disabled={busy===x.id}><Check size={13}/> Approve</button>}{x.status!=='removed'&&<button className="danger" onClick={()=>update('forum_posts',x.id,{status:'removed'},'Post')} disabled={busy===x.id}><X size={13}/> Remove</button>}</div></article>)}</div>{!data.forum.length&&<p className="admin-empty">No forum posts to review.</p>}</>}
 {tab==='submissions'&&<><div className="admin-section-title"><div><span className="admin-kicker">EDITORIAL INTAKE</span><h3>Student submissions</h3></div></div><div className="admin-submission-toolbar"><label>Search submissions<input type="search" value={submissionQuery} onChange={event=>setSubmissionQuery(event.target.value)} placeholder="Search title, text, section or notes"/></label><label>Review status<select value={submissionStatus} onChange={event=>setSubmissionStatus(event.target.value)}><option value="all">All statuses</option><option value="submitted">New</option><option value="under_review">Under review</option><option value="accepted">Accepted</option><option value="rejected">Declined</option></select></label><span>{filteredSubmissions.length} of {data.submissions.length} submissions</span></div><div className="admin-list">{filteredSubmissions.map(x=><article key={x.id}><div className="admin-item-meta"><span>{x.section}</span><span className={'admin-status '+x.status}>{x.status.replace('_',' ')}</span></div><h4>{x.title}</h4><p>{(x.content||'').slice(0,700)}{(x.content||'').length>700?'…':''}</p><small>{new Date(x.created_at).toLocaleString()} · Member {(x.author_id||'unknown').slice(0,8)} · {(x.content||'').trim().split(/\\s+/).filter(Boolean).length} words</small><details className="admin-submission-full"><summary>Read full written submission</summary><p>{x.content||'No written content supplied.'}</p></details><div className="admin-submission-tools"><button type="button" onClick={()=>copySubmission(x)}>Copy submission text</button></div><label className="admin-review-notes">Editorial feedback<textarea value={submissionNotes[x.id]??x.reviewer_notes??''} onChange={event=>setSubmissionNotes(current=>({...current,[x.id]:event.target.value}))} placeholder="Private reviewer notes (optional)"/></label><div className="admin-actions"><button disabled={busy===x.id} onClick={()=>saveSubmissionNotes(x)}>Save notes</button><button disabled={busy===x.id||x.status==='under_review'} onClick={()=>updateSubmission(x,'under_review')}><Eye size={13}/> Reviewing</button><button disabled={busy===x.id||x.status==='accepted'} onClick={()=>updateSubmission(x,'accepted')}><Check size={13}/> Accept</button><button className="danger" disabled={busy===x.id||x.status==='rejected'} onClick={()=>updateSubmission(x,'rejected')}><X size={13}/> Decline</button></div></article>)}</div>{!data.submissions.length&&<p className="admin-empty">No submissions have arrived yet.</p>}{!!data.submissions.length&&!filteredSubmissions.length&&<p className="admin-empty">No submissions match those filters.</p>}<p className="admin-footnote">Acceptance does not publish an article. The separate editorial and three-founder publication gate remains in force.</p></>}
 {tab==='moot-submissions'&&<><div className="admin-section-title"><div><span className="admin-kicker">MOOT COURT / EDITORIAL REVIEW</span><h3>Student memorials</h3></div></div><div className="admin-list">{data.mootSubmissions.map(x=><article data-reveal key={x.id}><div className="admin-item-meta"><span>{x.side.toUpperCase()} · CASE {x.case_id.slice(0,8)}</span><span className={'admin-status '+x.status}>{x.status}</span></div><h4>Moot Court argument</h4><p className="admin-moot-memorial">{x.memorial}</p><small>{new Date(x.created_at).toLocaleString()} · Member {x.author_id.slice(0,8)}</small>{x.status==='submitted'&&<div className="admin-actions"><button onClick={()=>update('moot_submissions',x.id,{status:'reviewed'},'Moot Court submission')} disabled={busy===x.id}><Check size={13}/> Mark reviewed</button></div>}</article>)}</div>{!data.mootSubmissions.length&&<p className="admin-empty">No Moot Court arguments have been submitted.</p>}</>}
 {tab==='projects'&&<><div className="admin-section-title"><div><span className="admin-kicker">COMMUNITY BUILDING</span><h3>Project proposals</h3></div></div><div className="admin-list">{data.projects.map(x=><article key={x.id}><div className="admin-item-meta"><span>Project proposal</span><span className={'admin-status '+x.status}>{x.status}</span></div><h4>{x.title}</h4><p>{x.summary}</p><p>{x.description}</p><small>{new Date(x.created_at).toLocaleString()}</small><div className="admin-actions">{x.status!=='open'&&<button onClick={()=>update('community_projects',x.id,{status:'open'},'Project')}><Check size={13}/> Approve & open</button>}{x.status!=='closed'&&<button onClick={()=>update('community_projects',x.id,{status:'closed'},'Project')}><X size={13}/> Close</button>}</div></article>)}</div><h4 className="admin-subheading">Project applications</h4><div className="admin-list">{data.applications.map(x=><article key={x.id}><div className="admin-item-meta"><span>Application · {x.project_id.slice(0,8)}</span><span className={'admin-status '+x.status}>{x.status}</span></div><p>{x.note||'No note supplied.'}</p><small>Member {x.applicant_id.slice(0,8)} · {new Date(x.created_at).toLocaleString()}</small><div className="admin-actions"><button onClick={()=>update('project_applications',x.id,{status:'accepted'},'Application')}><Check size={13}/> Accept</button><button className="danger" onClick={()=>update('project_applications',x.id,{status:'declined'},'Application')}><X size={13}/> Decline</button></div></article>)}</div></>}
 {tab==='announcements'&&<><div className="admin-section-title"><div><span className="admin-kicker">ORGANISATION UPDATES</span><h3>Announcements</h3></div><button className="admin-create" onClick={()=>setShowComposer(v=>!v)}><Plus size={14}/> New announcement</button></div>{showComposer&&<form className="admin-announcement-form" onSubmit={publish}><label>Title<input required maxLength={100} value={announcement.title} onChange={e=>setAnnouncement(v=>({...v,title:e.target.value}))}/></label><label>Message<textarea required rows={4} maxLength={1400} value={announcement.body} onChange={e=>setAnnouncement(v=>({...v,body:e.target.value}))}/></label><label>Audience<select value={announcement.audience} onChange={e=>setAnnouncement(v=>({...v,audience:e.target.value}))}><option value="public">Public</option><option value="members">Signed-in members</option></select></label><button className="admin-create" disabled={busy==='announcement'}>{busy==='announcement'?'Publishing…':'Publish announcement'}</button></form>}<div className="admin-list">{data.announcements.map(x=><article key={x.id}><div className="admin-item-meta"><span>{x.audience}</span><span className={'admin-status '+x.status}>{x.status}</span></div><h4>{x.title}</h4><p>{x.body}</p><small>{x.published_at?new Date(x.published_at).toLocaleString():'Not published'}</small>{x.status==='published'&&<div className="admin-actions"><button className="danger" onClick={()=>update('announcements',x.id,{status:'archived'},'Announcement')}><X size={13}/> Archive</button></div>}</article>)}</div></>}
 {tab==='reports'&&<><div className="admin-section-title"><div><span className="admin-kicker">COMMUNITY SAFETY</span><h3>Member reports</h3></div></div><div className="admin-list">{data.reports.map(x=><article key={x.id}><div className="admin-item-meta"><span>Post {x.post_id.slice(0,8)}</span><span className={'admin-status '+x.status}>{x.status}</span></div><h4>{x.reason}</h4><p>{x.details||'No additional details.'}</p><small>Reporter {x.reporter_id.slice(0,8)} · {new Date(x.created_at).toLocaleString()}</small><div className="admin-actions"><button onClick={()=>update('forum_reports',x.id,{status:'reviewed'},'Report')}><Eye size={13}/> Reviewed</button><button onClick={()=>update('forum_reports',x.id,{status:'actioned'},'Report')}><Check size={13}/> Actioned</button></div></article>)}</div>{!data.reports.length&&<p className="admin-empty">No member reports received.</p>}</>}
 {tab==='members'&&<><div className="admin-section-title"><div><span className="admin-kicker">OPT-IN PROFILES</span><h3>Member directory</h3></div></div><p className="admin-footnote">This list includes only members who chose public profile visibility. Private profiles and account email addresses are not exposed here.</p><div className="admin-member-grid">{data.members.map((x,i)=><article key={x.display_name+'-'+i}><div className="admin-member-avatar"><UserRound size={17}/></div><h4>{x.display_name}</h4><p>{x.bio||'Clarion community member'}</p><small>{x.interests||'No interests listed'}</small>{x.portfolio_items?.length>0&&<div className="admin-member-work">{x.portfolio_items.slice(0,3).map((item,i)=><span key={i}>{item.title}</span>)}</div>}</article>)}</div>{!data.members.length&&<p className="admin-empty">No members have opted into the directory yet.</p>}</>}
 {tab==='inbox'&&profile.role==='founder'&&<><div className="admin-section-title"><div><span className="admin-kicker">DIRECT ENQUIRIES</span><h3>Contact inbox</h3></div></div><div className="admin-list">{data.inbox.map(x=><article key={x.id}><div className="admin-item-meta"><span>{x.email}</span><span>{new Date(x.created_at).toLocaleDateString()}</span></div><h4>{x.subject}</h4><p>{x.message}</p><small>{x.name}</small><a href={'mailto:'+encodeURIComponent(x.email)+'?subject='+encodeURIComponent('Re: '+x.subject)}>Reply by email ↗</a></article>)}</div>{!data.inbox.length&&<p className="admin-empty">The inbox is clear.</p>}</>}
 </section></div></div>
}
