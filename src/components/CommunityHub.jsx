import { useEffect, useState } from 'react'
import { ArrowUpRight, Users, FolderKanban, Bell, UserRound, Plus, Send, ShieldCheck } from 'lucide-react'
import './CommunityHub.css'
const noop=()=>{}
const blank={display_name:'',bio:'',interests:'',visibility:'private',portfolio_items:[]}
export default function CommunityHub({supabase,user,profile,onNotice=noop,onSignIn=noop,mode='community'}){
 const [projects,setProjects]=useState([]),[announcements,setAnnouncements]=useState([]),[directory,setDirectory]=useState([]),[card,setCard]=useState(blank),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[composer,setComposer]=useState(false),[selected,setSelected]=useState(null),[application,setApplication]=useState('')
 const [form,setForm]=useState({title:'',summary:'',description:'',skills:''}),[portfolioTitle,setPortfolioTitle]=useState(''),[portfolioSummary,setPortfolioSummary]=useState('')
 useEffect(()=>{
  let live=true
  async function load(){
   setLoading(true)
   setCard(blank);setDirectory([]);setProjects([]);setAnnouncements([])
   if(!supabase){
    setProjects([]);setAnnouncements([]);setDirectory([]);setCard(blank);setLoading(false);return
   }
   try{
    const [projectResult,announcementResult]=await Promise.all([
     supabase.from('community_projects').select('id,title,summary,description,skills,status,created_at').eq('status','open').order('created_at',{ascending:false}),
     supabase.from('announcements').select('id,title,body,audience,published_at').eq('status','published').order('published_at',{ascending:false}).limit(8)
    ])
    if(projectResult.error)throw projectResult.error
    if(announcementResult.error)throw announcementResult.error
    let nextCard=blank,nextDirectory=[]
    if(user?.id){
     const [cardResult,directoryResult]=await Promise.all([
      supabase.from('member_cards').select('display_name,bio,interests,visibility,portfolio_items').eq('user_id',user.id).maybeSingle(),
      supabase.from('member_cards').select('display_name,bio,interests,portfolio_items').eq('visibility','public').neq('user_id',user.id).limit(24)
     ])
     if(cardResult.error)throw cardResult.error
     if(directoryResult.error)throw directoryResult.error
     if(cardResult.data)nextCard={...blank,...cardResult.data,portfolio_items:Array.isArray(cardResult.data.portfolio_items)?cardResult.data.portfolio_items:[]}
     nextDirectory=directoryResult.data||[]
    }
    if(!live)return
    setProjects(projectResult.data||[])
    setAnnouncements(announcementResult.data||[])
    setCard(nextCard)
    setDirectory(nextDirectory)
   }catch(error){
    if(live){
     setProjects([]);setAnnouncements([]);setDirectory([]);setCard(blank)
     onNotice('Community information could not be loaded: '+(error?.message||'Please refresh and try again.'))
    }
   }finally{
    if(live)setLoading(false)
   }
  }
  load()
  return()=>{live=false}
 },[supabase,user?.id,onNotice])
 async function saveProfile(e){
  e.preventDefault()
  if(!user)return onSignIn()
  setBusy(true)
  try{
   const {error}=await supabase.from('member_cards').upsert({
    user_id:user.id,
    display_name:card.display_name.trim()||profile?.display_name||'Clarion Member',
    bio:card.bio.trim(),
    interests:card.interests.trim(),
    visibility:card.visibility,
    portfolio_items:card.portfolio_items||[]
   },{onConflict:'user_id'})
   if(error)throw error
   onNotice('Member profile saved.')
  }catch(error){
   onNotice('Profile could not be saved: '+(error?.message||'Please try again.'))
  }finally{
   setBusy(false)
  }
 }
 function addPortfolioItem(){if(!portfolioTitle.trim())return;if((card.portfolio_items||[]).length>=10){onNotice('You can add up to 10 selected work items.');return;}setCard(v=>({...v,portfolio_items:[...(v.portfolio_items||[]),{title:portfolioTitle.trim(),summary:portfolioSummary.trim()}]}));setPortfolioTitle('');setPortfolioSummary('')}
 async function propose(e){
  e.preventDefault()
  if(!user)return onSignIn()
  setBusy(true)
  try{
   const skills=form.skills.split(',').map(x=>x.trim()).filter(Boolean).slice(0,8)
   const {error}=await supabase.from('community_projects').insert({
    title:form.title.trim(),summary:form.summary.trim(),description:form.description.trim(),
    skills,created_by:user.id,status:'proposed'
   })
   if(error)throw error
   setForm({title:'',summary:'',description:'',skills:''})
   setComposer(false)
   onNotice('Proposal sent for founder review.')
  }catch(error){
   onNotice('Proposal failed: '+(error?.message||'Please try again.'))
  }finally{
   setBusy(false)
  }
 }
 async function apply(id){
  if(!user)return onSignIn()
  setBusy(true)
  try{
   const {error}=await supabase.from('project_applications').insert({
    project_id:id,applicant_id:user.id,note:application.trim(),status:'submitted'
   })
   if(error)throw error
   setSelected(null)
   setApplication('')
   onNotice('Application sent to the project team.')
  }catch(error){
   onNotice(error?.code==='23505'?'You have already applied.':'Application failed: '+(error?.message||'Please try again.'))
  }finally{
   setBusy(false)
  }
 }
 if(mode==='profile'&&loading)return <div className="community-hub"><div className="community-empty">Loading your member profile…</div></div>
 if(mode==='profile')return <div className="community-hub" data-reveal><div className="community-intro"><span className="community-kicker">MEMBER SPACE / PROFILE</span><h2>Your place in <em>Clarion.</em></h2><p>Profiles are private unless you choose to make them visible to the community.</p></div>{!user?<div className="community-empty"><UserRound/><h3>Sign in to manage your profile.</h3><button className="community-primary" onClick={onSignIn}>Member sign in</button></div>:<div className="community-profile-layout"><form className="community-panel" onSubmit={saveProfile}><span className="community-kicker">YOUR MEMBER CARD</span><label>Display name<input maxLength={60} value={card.display_name} onChange={e=>setCard(v=>({...v,display_name:e.target.value}))} placeholder={profile?.display_name||'Name or pseudonym'}/></label><label>Short introduction<textarea rows={4} maxLength={450} value={card.bio} onChange={e=>setCard(v=>({...v,bio:e.target.value}))}/></label><label>Areas of interest<input maxLength={180} value={card.interests} onChange={e=>setCard(v=>({...v,interests:e.target.value}))} placeholder="Constitutional law, technology policy"/></label><label>Visibility<select value={card.visibility} onChange={e=>setCard(v=>({...v,visibility:e.target.value}))}><option value="private">Private — only you</option><option value="public">Visible to community</option></select></label><details className="community-portfolio-details"><summary>Selected work <span>{card.portfolio_items?.length||0}</span></summary><p className="community-portfolio-note">Add a few projects or research pieces you are comfortable sharing. These appear only when your profile is public.</p>{(card.portfolio_items||[]).map((item,i)=><div className="community-portfolio-item" key={i}><div><b>{item.title}</b><p>{item.summary}</p></div><button type="button" onClick={()=>setCard(v=>({...v,portfolio_items:v.portfolio_items.filter((_,index)=>index!==i)}))}>Remove</button></div>)}<label>Work title<input maxLength={90} value={portfolioTitle} onChange={e=>setPortfolioTitle(e.target.value)} placeholder="Research note or project"/></label><label>Short description<textarea rows={2} maxLength={250} value={portfolioSummary} onChange={e=>setPortfolioSummary(e.target.value)} placeholder="What did you explore or create?"/></label><button type="button" className="community-secondary" onClick={addPortfolioItem}>Add selected work</button></details><button className="community-primary" disabled={busy}>{busy?'Saving…':'Save profile'} <ArrowUpRight size={14}/></button><small>Do not include contact details, school IDs or private documents.</small></form><aside className="community-panel community-preview"><span className="community-kicker">PREVIEW</span><div className="community-avatar"><UserRound/></div><h3>{card.display_name||profile?.display_name||'Your display name'}</h3><p>{card.bio||'Your introduction will appear here.'}</p><span>{card.interests||'Areas of interest'}</span>{card.portfolio_items?.length>0&&<div className="community-preview-work"><b>Selected work</b>{card.portfolio_items.slice(0,3).map((item,i)=><p key={i}>{item.title}</p>)}</div>}<div className="community-visibility"><ShieldCheck size={14}/>{card.visibility==='public'?'Visible to members':'Private profile'}</div></aside></div>}</div>
 return <div className="community-hub"><div className="community-intro"><span className="community-kicker">CLARION / COMMUNITY</span><h2>Ideas grow through <em>participation.</em></h2><p>Find a project, share a proposal or catch up on updates from the founding team. Participation is collaborative, moderated and educational.</p></div>
 <div className="community-section-heading"><div><span className="community-kicker">LATEST FROM CLARION</span><h3>Announcements</h3></div><Bell size={18}/></div>{announcements.length?<div className="community-announcements">{announcements.map(a=><article key={a.id}><span>{a.audience==='members'?'MEMBERS':'CLARION UPDATE'}</span><h4>{a.title}</h4><p>{a.body}</p><small>{a.published_at?new Date(a.published_at).toLocaleDateString():'Clarion'}</small></article>)}</div>:<div className="community-empty compact"><Bell/><p>No announcements yet.</p></div>}
 <div className="community-section-heading project-heading"><div><span className="community-kicker">WORK TOGETHER</span><h3>Community projects</h3></div><button className="community-secondary" onClick={()=>setComposer(v=>!v)}><Plus size={14}/> Propose a project</button></div>
 {composer&&<form className="community-panel project-form" onSubmit={propose}><h4>Share a project idea</h4><p>Proposals are reviewed before appearing publicly. Do not include private case details.</p><label>Project title<input required maxLength={90} value={form.title} onChange={e=>setForm(v=>({...v,title:e.target.value}))}/></label><label>Short summary<input required maxLength={180} value={form.summary} onChange={e=>setForm(v=>({...v,summary:e.target.value}))}/></label><label>Project description<textarea required rows={4} maxLength={1400} value={form.description} onChange={e=>setForm(v=>({...v,description:e.target.value}))}/></label><label>Useful skills<input value={form.skills} maxLength={180} onChange={e=>setForm(v=>({...v,skills:e.target.value}))} placeholder="Research, writing, design"/></label><button className="community-primary" disabled={busy}>{busy?'Sending…':'Send proposal'} <Send size={14}/></button></form>}
 {loading?<div className="community-empty">Loading community spaces…</div>:projects.length?<div className="community-project-grid">{projects.map(p=><article className="community-project-card" data-reveal key={p.id}><div className="community-project-meta"><FolderKanban size={16}/> OPEN PROJECT</div><h4>{p.title}</h4><p>{p.summary}</p>{p.skills?.length>0&&<div className="community-tags">{p.skills.map(s=><span key={s}>{s}</span>)}</div>}<button className="community-link" onClick={()=>setSelected(selected===p.id?null:p.id)}>{selected===p.id?'Close details':'View project'} <ArrowUpRight size={14}/></button>{selected===p.id&&<div className="community-application"><p>{p.description}</p><label>Note to the project team<textarea rows={3} maxLength={600} value={application} onChange={e=>setApplication(e.target.value)}/></label><button className="community-primary" disabled={busy} onClick={()=>apply(p.id)}>Apply to participate</button></div>}</article>)}</div>:<div className="community-empty"><Users/><h3>Projects are taking shape.</h3><p>Approved opportunities will appear here. You can send the founders a proposal in the meantime.</p></div>}
 {user&&<section className="community-directory"><div className="community-section-heading"><div><span className="community-kicker">OPT-IN DIRECTORY</span><h3>Community members</h3></div><Users size={18}/></div>{directory.length?<div className="community-directory-grid">{directory.map((p,i)=><article key={p.display_name+'-'+i}><div className="community-avatar small"><UserRound/></div><h4>{p.display_name}</h4><p>{p.bio||'Clarion community member'}</p><small>{p.interests}</small>{p.portfolio_items?.length>0&&<div className="community-directory-work">{p.portfolio_items.slice(0,2).map((item,i)=><span key={i}>{item.title}</span>)}</div>}</article>)}</div>:<p className="community-muted">No other members have chosen to appear yet.</p>}</section>}
 <div className="community-note"><ShieldCheck size={15}/> Clarion is an educational community, not a legal advice service. Projects and discussions follow community and privacy standards.</div></div>
}
