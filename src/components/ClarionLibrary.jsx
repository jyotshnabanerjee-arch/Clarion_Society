import { useCallback, useEffect, useRef, useState } from 'react'
import { BookOpen, Search, UploadCloud, FileText, Download, ExternalLink, SlidersHorizontal, X, FolderOpen, ShieldCheck, RefreshCw } from 'lucide-react'
import './ClarionLibrary.css'
import { isHttpUrl } from '../lib/validation.js'

const BUCKET = 'clarion-library'
const MAX_FILE_SIZE = 20 * 1024 * 1024
const PAGE_SIZE = 30
const RESOURCE_SELECT = 'id,title,description,category,resource_type,jurisdiction,source_url,file_name,mime_type,file_size,storage_path,status,created_at,created_by,content_version,published_at'

function applyLibraryFilters(request, query, category, kind) {
  if (category !== 'all') request = request.eq('category', category)
  if (kind !== 'all') request = request.eq('resource_type', kind)
  const term = query.trim().replace(/[^\p{L}\p{N}\s_-]/gu, ' ').replace(/\s+/g, ' ').trim()
  if (term) request = request.or(['title','description','category','jurisdiction'].map(field => field+'.ilike.%'+term+'%').join(','))
  return request
}
const ALLOWED_EXTENSIONS = new Set(['pdf','doc','docx','txt'])
const TYPE_LABELS = { judgment:'Judgment', legislation:'Legislation', article:'Research paper', report:'Report', guide:'Study guide', other:'Other' }
const CATEGORIES = ['Constitutional Law','Criminal Law','Civil Law','International Law','Human Rights','Public Policy','Legal Education','Other']
const JURISDICTIONS = ['India','United Kingdom','International','Comparative','Other']
const EMPTY_UPLOAD = {title:'',description:'',category:CATEGORIES[0],resource_type:'other',jurisdiction:'India',source_url:'',file:null}

function validateSourceUrl(value) {
  return !value.trim() || isHttpUrl(value)
}

function validateFile(file) {
  const extension = file.name.split('.').pop()?.toLowerCase()
  return file.name.length <= 180 && ALLOWED_EXTENSIONS.has(extension) && file.size > 0 && file.size <= MAX_FILE_SIZE
}

export default function ClarionLibrary({ supabase, user, profile, onNotice, onSignIn }) {
  const canManage = ['founder','editor'].includes(profile?.role)
  const [resources,setResources] = useState([])
  const [loading,setLoading] = useState(true)
  const [loadingMore,setLoadingMore] = useState(false)
  const [hasMore,setHasMore] = useState(false)
  const [publishedCount,setPublishedCount] = useState(0)
  const requestGeneration = useRef(0)
  const [query,setQuery] = useState('')
  const [category,setCategory] = useState('all')
  const [kind,setKind] = useState('all')
  const [showUpload,setShowUpload] = useState(false)
  const [busy,setBusy] = useState(false)
  const [upload,setUpload] = useState(EMPTY_UPLOAD)
  const [editingResource,setEditingResource] = useState(null)

  const refresh = useCallback(async () => {
    const generation = ++requestGeneration.current
    if (!supabase) {
      setResources([])
      setPublishedCount(0)
      setHasMore(false)
      setLoading(false)
      return
    }
    setLoading(true)
    setLoadingMore(false)
    setResources([])
    setHasMore(false)
    try {
      let request = supabase.from('library_resources').select(RESOURCE_SELECT)
        .order('created_at',{ascending:false}).range(0,PAGE_SIZE-1)
      if (!canManage) request = request.eq('status','published')
      request = applyLibraryFilters(request,query,category,kind)
      const countRequest = supabase.from('library_resources').select('id',{count:'exact',head:true}).eq('status','published')
      const [pageResult,countResult] = await Promise.all([request,countRequest])
      if (pageResult.error) throw pageResult.error
      if (generation !== requestGeneration.current) return
      const rows = pageResult.data || []
      setResources(rows)
      setHasMore(rows.length === PAGE_SIZE)
      setPublishedCount(countResult.error ? rows.filter(item=>item.status==='published').length : (countResult.count || 0))
    } catch (error) {
      if (generation === requestGeneration.current) {
        onNotice?.('The Clarion Library could not load: '+(error?.message || 'Unexpected error.'))
        setResources([])
        setPublishedCount(0)
      }
    } finally {
      if (generation === requestGeneration.current) setLoading(false)
    }
  },[supabase,canManage,onNotice,query,category,kind])

  useEffect(()=>{refresh()},[refresh])

  async function loadMore(){
    if (!supabase || loadingMore || !hasMore) return
    const generation = requestGeneration.current
    setLoadingMore(true)
    try {
      let request = supabase.from('library_resources').select(RESOURCE_SELECT)
        .order('created_at',{ascending:false}).range(resources.length,resources.length+PAGE_SIZE-1)
      if (!canManage) request = request.eq('status','published')
      request = applyLibraryFilters(request,query,category,kind)
      const {data,error} = await request
      if (error) throw error
      if (generation !== requestGeneration.current) return
      const rows = data || []
      setResources(current=>[...current,...rows])
      setHasMore(rows.length === PAGE_SIZE)
    } catch(error) {
      if (generation === requestGeneration.current) onNotice?.('More library resources could not be loaded: '+(error?.message || 'Unexpected error.'))
    } finally {
      if (generation === requestGeneration.current) setLoadingMore(false)
    }
  }

  const visible = resources

  function updateUpload(key,value){setUpload(current=>({...current,[key]:value}))}

  function openResourceEditor(item) {
    setEditingResource(item)
    setUpload({
      title:item.title || '',
      description:item.description || '',
      category:item.category || CATEGORIES[0],
      resource_type:item.resource_type || 'other',
      jurisdiction:item.jurisdiction || 'India',
      source_url:item.source_url || '',
      file:null,
    })
    setShowUpload(true)
  }

  async function submitUpload(event){
    event.preventDefault()
    if(!user){onSignIn?.();onNotice?.('Sign in with an authorised editor or founder account to manage resources.');return}
    if(!canManage){onNotice?.('Only authorised Clarion editors and founders can manage Library resources.');return}
    if(!supabase){onNotice?.('The library is not connected to Supabase yet.');return}
    const file=upload.file
    if(!editingResource&&!file){onNotice?.('Choose a PDF, Word document or text file first.');return}
    if(!editingResource&&file&&!validateFile(file)){onNotice?.('Choose a non-empty PDF, DOC, DOCX or TXT file no larger than 20 MB, with a filename of 180 characters or fewer.');return}
    if(upload.title.trim().length < 2 || upload.title.trim().length > 140 || upload.description.trim().length > 600){onNotice?.('Check the title (2–140 characters) and description (up to 600 characters).');return}
    if(upload.source_url.trim().length>2048||!validateSourceUrl(upload.source_url)){onNotice?.('The source URL must be a valid HTTP or HTTPS address of 2,048 characters or fewer.');return}

    setBusy(true)
    try {
      if(editingResource){
        const {error}=await supabase.from('library_resources').update({
          title:upload.title.trim(),
          description:upload.description.trim(),
          category:upload.category,
          resource_type:upload.resource_type,
          jurisdiction:upload.jurisdiction,
          source_url:upload.source_url.trim()||null,
        }).eq('id',editingResource.id)
        if(error)throw error
        setEditingResource(null)
        setUpload(EMPTY_UPLOAD)
        setShowUpload(false)
        onNotice?.('Resource details updated. If its content changed, the previous approvals have been invalidated.')
      }else{
        const form = new FormData()
        form.set('file',file)
        form.set('title',upload.title.trim())
        form.set('description',upload.description.trim())
        form.set('category',upload.category)
        form.set('resource_type',upload.resource_type)
        form.set('jurisdiction',upload.jurisdiction)
        form.set('source_url',upload.source_url.trim())
        const {data,error}=await supabase.functions.invoke('library-upload',{body:form})
        if(error) {
          let message=error.message || 'The secure upload service could not accept this file.'
          if(error.context && typeof error.context.json==='function') {
            const details=await error.context.json().catch(()=>null)
            if(details?.error) message=details.error
          }
          throw new Error(message)
        }
        if(!data?.ok) throw new Error('The secure upload service did not confirm the document.')
        setUpload(EMPTY_UPLOAD)
        setShowUpload(false)
        onNotice?.('Document uploaded as a private draft. Publication requires approval from all three founders.')
      }
      await refresh()
    } catch(error) {
      onNotice?.((editingResource?'Resource update failed: ':'Upload failed: ')+(error?.message || 'Unexpected error.'))
    } finally {
      setBusy(false)
    }
  }

  async function openResource(item){
    if(!supabase) return
    // Open synchronously during the click gesture so popup blockers do not reject it.
    const tab = window.open('about:blank','_blank')
    if(!tab){onNotice?.('Your browser blocked the new tab. Allow pop-ups for this site and try again.');return}
    try {
      const {data,error}=await supabase.storage.from(BUCKET).createSignedUrl(item.storage_path,60)
      if(error) throw error
      tab.opener = null
      tab.location.href = data.signedUrl
    } catch(error) {
      tab.close()
      onNotice?.('This file could not be opened: '+(error?.message || 'Unexpected error.'))
    }
  }

  async function changeStatus(item,status){
    if(!canManage || !supabase) return
    if(status==='published'){onNotice?.('Library resources can only be published after all three founders approve the current version in the Founder Dashboard.');return}
    try {
      const {error}=await supabase.from('library_resources').update({status}).eq('id',item.id)
      if(error) throw error
      onNotice?.(status==='published'?'Resource published.':'Resource saved as a draft.')
      await refresh()
    } catch(error) {
      onNotice?.('Resource status could not be updated: '+(error?.message || 'Unexpected error.'))
    }
  }

  async function removeResource(item){
    if(!canManage || !supabase || !window.confirm('Remove this library resource? This also deletes its uploaded file.')) return
    try {
      const {error}=await supabase.from('library_resources').delete().eq('id',item.id)
      if(error) throw error
      let cleanupWarning = ''
      try {
        const {error:storageError}=await supabase.storage.from(BUCKET).remove([item.storage_path])
        if(storageError) cleanupWarning = ' The catalogue entry was removed, but its stored file could not be deleted and needs administrator cleanup.'
      } catch {
        cleanupWarning = ' The catalogue entry was removed, but file cleanup could not be confirmed.'
      }
      onNotice?.('Resource removed from the library.'+cleanupWarning)
      await refresh()
    } catch(error) {
      onNotice?.('Resource could not be removed: '+(error?.message || 'Unexpected error.'))
    }
  }

  return <section className="clarion-library" data-reveal>
    <div className="library-intro" data-reveal>
      <div className="library-intro-mark"><BookOpen size={25}/></div>
      <div><span className="library-kicker">RESEARCH RESOURCE CENTRE</span><h2>A library built <em>by Clarion.</em></h2><p>Browse research materials uploaded by authorised Clarion editors. New files remain private until all three founders approve the exact version after manual review. This review is not an antivirus scan.</p></div>
      <div className="library-count"><strong>{publishedCount}</strong><span>published resources</span></div>
    </div>

    <div className="library-toolbar">
      <label className="library-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search titles, topics or jurisdictions"/></label>
      <label className="library-filter"><SlidersHorizontal size={15}/><select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">All subjects</option>{CATEGORIES.map(value=><option key={value}>{value}</option>)}</select></label>
      <label className="library-filter"><select value={kind} onChange={e=>setKind(e.target.value)}><option value="all">All resource types</option>{Object.entries(TYPE_LABELS).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
      {canManage&&<button className="library-upload-trigger" onClick={()=>{if(showUpload){setShowUpload(false);setEditingResource(null);setUpload(EMPTY_UPLOAD)}else{setEditingResource(null);setUpload(EMPTY_UPLOAD);setShowUpload(true)}}}><UploadCloud size={16}/>{showUpload?'Close form':'Upload resource'}</button>}
    </div>

    {showUpload&&canManage&&<form className="library-upload-panel" onSubmit={submitUpload}>
      <div className="library-panel-heading"><div><span className="library-kicker">EDITOR WORKSPACE</span><h3>{editingResource?'Edit resource details':'Add a resource'}</h3><p>{editingResource?'Update catalogue details. Changes create a new version and restart founder approval. To replace the document itself, upload a new resource.':'Upload a document and enter its catalogue details. Nothing is preloaded.'}</p></div><button type="button" className="library-close" onClick={()=>{setShowUpload(false);setEditingResource(null);setUpload(EMPTY_UPLOAD)}} aria-label="Close upload form"><X size={18}/></button></div>
      <div className="library-form-grid">
        <label className="wide">Resource title<input required minLength={2} maxLength={140} value={upload.title} onChange={e=>updateUpload('title',e.target.value)} placeholder="Enter the document title"/></label>
        <label className="wide">Short description<textarea rows="3" maxLength={600} value={upload.description} onChange={e=>updateUpload('description',e.target.value)} placeholder="Add a short description for readers"/></label>
        <label>Subject<select value={upload.category} onChange={e=>updateUpload('category',e.target.value)}>{CATEGORIES.map(value=><option key={value}>{value}</option>)}</select></label>
        <label>Resource type<select value={upload.resource_type} onChange={e=>updateUpload('resource_type',e.target.value)}>{Object.entries(TYPE_LABELS).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
        <label>Jurisdiction<select value={upload.jurisdiction} onChange={e=>updateUpload('jurisdiction',e.target.value)}>{JURISDICTIONS.map(value=><option key={value}>{value}</option>)}</select></label>
        <label>Official source URL (optional)<input type="url" value={upload.source_url} onChange={e=>updateUpload('source_url',e.target.value)} placeholder="https://…"/></label>
        {editingResource?<div className="wide library-current-file"><FileText size={15}/> Current document: {editingResource.file_name}</div>:<label className="wide library-file-field"><span>Document file <small>PDF, DOC, DOCX or TXT · up to 20 MB</small></span><input required type="file" accept=".pdf,.doc,.docx,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" onChange={e=>updateUpload('file',e.target.files?.[0]||null)}/></label>}
        <div className="library-approval-note"><ShieldCheck size={15}/> Every document is saved privately as a draft. All three founders must approve the current version before publication.</div>
      </div>
      <div className="library-form-actions"><span>Only authorised editors and founders can manage uploads.</span><button className="library-upload-trigger" disabled={busy}>{busy?(editingResource?'Saving…':'Uploading…'):editingResource?'Save details':'Upload private draft'} <UploadCloud size={15}/></button></div>
    </form>}

    <div className="library-results-head"><div><span className="library-kicker">THE COLLECTION</span><h3>{query||category!=='all'||kind!=='all'?'Search results':'Browse resources'}</h3></div><span>{visible.length} {visible.length===1?'item':'items'}</span></div>
    {loading?<div className="library-empty"><RefreshCw size={22}/><h3>Loading the library</h3><p>Retrieving available resources.</p></div>:visible.length===0?<div className="library-empty"><FolderOpen size={27}/><h3>{resources.length?'No matching resources':'The library is ready for its first upload.'}</h3><p>{resources.length?'Try changing your search or filters.':'No legal content has been added yet. Authorised editors can upload documents directly from this page.'}</p>{canManage&&<button className="library-upload-trigger" onClick={()=>setShowUpload(true)}><UploadCloud size={15}/> Upload the first resource</button>}</div>:<div className="library-grid">{visible.map(item=><article className="library-card" data-reveal key={item.id}>
      <div className="library-card-top"><span className="library-file-icon"><FileText size={19}/></span><span className={'library-status '+item.status}>{item.status}</span></div>
      <span className="library-card-meta">{item.category} · {item.jurisdiction}</span><h4>{item.title}</h4><p>{item.description||'No description provided.'}</p>
      <div className="library-card-bottom"><span>{TYPE_LABELS[item.resource_type]||'Resource'}{item.file_size? ' · '+(item.file_size/1024/1024).toFixed(1)+' MB':''}</span><button onClick={()=>openResource(item)}><Download size={14}/> Open file</button>{item.source_url&&<a href={item.source_url} target="_blank" rel="noopener noreferrer"><ExternalLink size={13}/> Source</a>}</div>
      {canManage&&<div className="library-manage-actions"><button onClick={()=>openResourceEditor(item)}>Edit details</button>{item.status==='published'?<button onClick={()=>changeStatus(item,'draft')}>Unpublish</button>:<span className="library-awaiting-approval">{item.status==='draft'?'Awaiting founder approval':'Archived'}</span>}<button className="remove" onClick={()=>removeResource(item)}>Remove</button></div>}
    </article>)}</div>}
    {hasMore&&<div className="library-load-more"><button className="library-upload-trigger" onClick={loadMore} disabled={loadingMore}>{loadingMore?'Loading…':'Load more resources'}</button></div>}
    <div className="library-footnote"><ShieldCheck size={15}/><span>Library uploads are restricted to authorised Clarion editors and founders. Published resources are available for educational use; Clarion does not provide legal advice.</span></div>
  </section>
}
