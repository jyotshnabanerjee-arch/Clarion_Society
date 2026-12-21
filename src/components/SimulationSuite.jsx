import { useEffect, useState } from 'react'
import { AlarmClock, ArrowRight, CheckCircle2, FileWarning, Gavel, Handshake, MessageSquareText, Scale, ShieldAlert, RotateCcw, Trophy } from 'lucide-react'
import './SimulationSuite.css'

const games = [
  {id:'trap',number:'01',title:'Spot the Trap',subtitle:'Contract Redlining Speedrun',icon:FileWarning,tag:'ISSUE SPOTTING'},
  {id:'objection',number:'02',title:'Objection! On Your Feet',subtitle:'Courtroom Reflex Simulator',icon:Gavel,tag:'EVIDENCE & REASONING'},
  {id:'deal',number:'03',title:'The Deal Table',subtitle:'Branching Negotiation RPG',icon:Handshake,tag:'NEGOTIATION'},
  {id:'intake',number:'04',title:'Intake Triage',subtitle:'Client Consultation Sim',icon:MessageSquareText,tag:'CLIENT COMMUNICATION'},
  {id:'ethics',number:'05',title:'Ethical Minefield',subtitle:'60-Second Micro-Scenarios',icon:ShieldAlert,tag:'PROFESSIONAL JUDGMENT'}
]
const clauses = [
 {id:'scope',label:'Clause 1 · Scope',text:'The recipient may use confidential information for evaluating the proposed collaboration only.',risk:false,options:[['Keep as drafted','The purpose is reasonably limited.'],['Expand to any business purpose','This would broaden permitted use unnecessarily.']]},
 {id:'duration',label:'Clause 2 · Duration',text:'All confidentiality obligations continue forever, regardless of the type of information or whether it becomes public.',risk:true,options:[['Use a defined period, with exceptions for trade secrets','A tailored duration is clearer and more proportionate.'],['Keep the indefinite period for everything','This may create an unnecessarily broad obligation.']]},
 {id:'liability',label:'Clause 3 · Liability',text:'The recipient is responsible for every loss of any kind, whether direct, indirect, foreseeable or unrelated to its conduct.',risk:true,options:[['Clarify causation, scope and appropriate limits','This makes responsibility more predictable and connected to conduct.'],['Remove all responsibility','A blanket removal may leave legitimate risks unaddressed.']]},
 {id:'return',label:'Clause 4 · Return of material',text:'On request, the recipient must return or securely delete materials, subject to reasonable legal-retention and routine-backup exceptions.',risk:false,options:[['Keep with the stated exceptions','The clause recognises practical retention needs.'],['Delete the exceptions','This may conflict with legal or technical retention requirements.']]}
]
const objections = [
 {line:'“I saw the defendant near the building that evening.”',ground:'none',why:'The statement may be relevant depending on the issue being decided; relevance is not automatically absent.',correct:true},
 {line:'“My neighbour told me that the manager admitted changing the figures.”',ground:'hearsay',why:'The witness is repeating an out-of-court statement for its truth. In this simplified exercise, hearsay is the likely issue.',correct:true},
 {line:'“You agree that you were careless, don’t you?”',ground:'leading',why:'A leading question suggests the answer, especially in a setting where leading questions may be restricted.',correct:true},
 {line:'“The report says the figures changed, so the manager must be dishonest.”',ground:'speculation',why:'The conclusion about dishonesty goes beyond what the report itself establishes.',correct:true}
]
const dealSteps = [
 {prompt:'The brand offers a small fixed fee but wants unlimited use of the creator’s work. What do you do?',choices:[['Ask to define usage, duration and territory', {leverage:2,probability:1,trust:1},'You identify the commercial issue and invite a workable discussion.'],['Accept immediately to secure the deal',{leverage:-2,probability:2,trust:0},'The deal is more likely, but the creator gives up important negotiating ground.'],['Reject the offer without a counterproposal',{leverage:0,probability:-2,trust:-1},'You protect against a poor deal, but close off a possible solution.']]},
 {prompt:'The brand agrees to limited usage but asks for a lower fee. What is your next move?',choices:[['Offer a lower fee only if usage is narrower',{leverage:1,probability:1,trust:1},'You connect price to the value being licensed.'],['Agree to the lower fee and broad usage',{leverage:-2,probability:2,trust:0},'The deal may close, but the trade-off is unbalanced.'],['Ask for a short call to understand its budget',{leverage:0,probability:1,trust:2},'You gather information before making another proposal.']]},
 {prompt:'The brand wants a quick signature and says the details can be sorted later.',choices:[['Request the agreed points in writing first',{leverage:2,probability:0,trust:1},'You protect clarity without ending the discussion.'],['Sign now and rely on the verbal promise',{leverage:-2,probability:1,trust:0},'Important details may become difficult to prove or resolve.'],['Pause and explain what remains unresolved',{leverage:1,probability:0,trust:2},'You set a professional boundary and keep communication open.']]}
]
const intakeQuestions = [
 ['When did the missed payment first happen?','Timing can reveal urgency and whether deadlines may matter.'],
 ['What does the written agreement or payslip say?','Documents can help establish the agreed terms and payment history.'],
 ['Where did the work take place?','Location can affect which rules and support channels may apply.'],
 ['Has the employer given a reason in writing?','The explanation may help identify the issues that need checking.'],
 ['Is there an immediate safety concern or an urgent deadline?','Urgency should be identified before routine fact-gathering continues.']
]
const ethics = [
 {prompt:'A friend sends you a screenshot containing confidential information from their workplace and asks you to use it in your student article.',choices:[['Do not use or circulate it; explain the concern and seek guidance', 'sound','You avoid spreading potentially confidential material and ask for an appropriate review.'],['Publish it because it supports your argument','poor','Interesting evidence does not make unauthorised disclosure appropriate.'],['Forward it to the whole student group for opinions','poor','Wider circulation increases the confidentiality concern.']]},
 {prompt:'A fictional client asks you to leave out a document that may weaken their position in a practice exercise.',choices:[['Do not misrepresent the record; raise the issue with the supervisor','sound','Honesty and supervision matter even when the information is inconvenient.'],['Remove it so the argument looks stronger','poor','Concealing relevant material undermines integrity.'],['Promise the client you can keep it hidden','poor','This creates an improper expectation and crosses an ethical boundary.']]},
 {prompt:'You discover that a source in your draft is outdated just before publication.',choices:[['Pause publication, verify the current position and correct the draft','sound','Accuracy takes priority over rushing a publication.'],['Leave it because the deadline is close','poor','An outdated source can mislead readers.'],['Delete the citation without checking the claim','poor','Removing a citation does not verify the underlying statement.']]}
]

export default function SimulationSuite(){
 const [active,setActive]=useState('trap')
 const [seconds,setSeconds]=useState(120)
 const [running,setRunning]=useState(false)
 const [selected,setSelected]=useState([])
 const [rewrites,setRewrites]=useState({})
 const [trapDone,setTrapDone]=useState(false)
 const [obIndex,setObIndex]=useState(0)
 const [obAnswer,setObAnswer]=useState('')
 const [obSeconds,setObSeconds]=useState(10)
 const [obScore,setObScore]=useState(0)
 const [dealIndex,setDealIndex]=useState(0)
 const [meters,setMeters]=useState({leverage:5,probability:5,trust:5})
 const [dealNotes,setDealNotes]=useState([])
 const [intakeAsked,setIntakeAsked]=useState([])
 const [intakeResult,setIntakeResult]=useState('')
 const [ethIndex,setEthIndex]=useState(0)
 const [ethChoice,setEthChoice]=useState(null)
 const [ethScore,setEthScore]=useState(0)
 useEffect(()=>{if(!running||seconds<=0)return;const t=setTimeout(()=>setSeconds(s=>s-1),1000);return()=>clearTimeout(t)},[running,seconds])
 useEffect(()=>{if(seconds===0)setRunning(false)},[seconds])
 useEffect(()=>{if(active!=='objection'||obAnswer||obSeconds<=0)return;const t=setTimeout(()=>setObSeconds(s=>s-1),1000);return()=>clearTimeout(t)},[active,obAnswer,obSeconds])
 useEffect(()=>{if(active==='objection'&&obSeconds===0&&!obAnswer)setObAnswer('none')},[active,obSeconds,obAnswer])
 const resetTrap=()=>{setSeconds(120);setRunning(false);setSelected([]);setRewrites({});setTrapDone(false)}
 const chooseRisk=id=>{if(trapDone||seconds===0)return;setSelected(a=>a.includes(id)?a.filter(x=>x!==id):[...a,id])}
 const submitTrap=()=>{setRunning(false);setTrapDone(true)}
 const trapScore=clauses.filter(c=>selected.includes(c.id)===c.risk).length
 const chooseObjection=ground=>{if(obAnswer)return;setObAnswer(ground);if(ground===objections[obIndex].ground&&objections[obIndex].correct)setObScore(s=>s+1)}
 const nextOb=()=>{setObIndex(i=>(i+1)%objections.length);setObAnswer('');setObSeconds(10)}
 const makeDealChoice=choice=>{const [label,change,note]=choice;setMeters(m=>Object.fromEntries(Object.entries(m).map(([k,v])=>[k,Math.max(0,Math.min(10,v+change[k]))])));setDealNotes(n=>[...n,note]);setDealIndex(i=>i+1)}
 const resetDeal=()=>{setDealIndex(0);setMeters({leverage:5,probability:5,trust:5});setDealNotes([])}
 const toggleQuestion=i=>setIntakeAsked(a=>a.includes(i)?a.filter(x=>x!==i):[...a,i])
 const resetIntake=()=>{setIntakeAsked([]);setIntakeResult('')}
 const chooseEth=(choice)=>{setEthChoice(choice);if(choice[1]==='sound')setEthScore(s=>s+1)}
 const nextEth=()=>{setEthIndex(i=>(i+1)%ethics.length);setEthChoice(null)}
 const activeGame=games.find(g=>g.id===active)
 return <div className="simulation-suite" data-reveal>
  <div className="ss-hero"><div className="ss-kicker">THE PRACTICE LAB / INTERACTIVE LEARNING</div><h2>Think quickly. <em>Reason carefully.</em></h2><p>Five short simulations built around the decisions, judgment and communication that legal work can demand. Every scenario is fictional and designed for learning—not legal advice or professional certification.</p><div className="ss-hero-meta"><span><Scale size={15}/> FIVE SIMULATORS</span><span><AlarmClock size={15}/> SHORT ROUNDS</span><span><Trophy size={15}/> LEARN FROM EVERY CHOICE</span></div></div>
  <div className="ss-layout">
   <aside className="ss-menu">{games.map(g=><button data-reveal key={g.id} className={active===g.id?'ss-menu-item active':'ss-menu-item'} onClick={()=>setActive(g.id)}><span className="ss-menu-num">{g.number}</span><g.icon size={19}/><span><b>{g.title}</b><small>{g.subtitle}</small></span><ArrowRight size={15}/></button>)}</aside>
   <section className="ss-game">
    <div className="ss-game-head"><span>{activeGame.number} / {activeGame.tag}</span><h3>{activeGame.title}</h3><p>{activeGame.subtitle}</p></div>
    {active==='trap'&&<div className="ss-content">
     <div className="ss-brief"><b>SCENARIO · CREATOR COLLABORATION NDA</b><p>You are reviewing a fictional one-page NDA before a creator discusses a possible brand collaboration. Select clauses that deserve a closer look. Then choose a drafting response.</p></div>
     <div className="ss-timer"><span><AlarmClock size={16}/> {String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</span><div><button onClick={()=>setRunning(true)} disabled={running||seconds===0||trapDone}>Start</button><button onClick={submitTrap} disabled={trapDone}>Finish</button><button onClick={resetTrap}><RotateCcw size={14}/> Reset</button></div></div>
     <div className="ss-clause-list">{clauses.map(c=><article data-reveal key={c.id} className={selected.includes(c.id)?'ss-clause flagged':'ss-clause'}><button className="ss-clause-select" onClick={()=>chooseRisk(c.id)} disabled={trapDone||seconds===0}><span className="ss-check">{selected.includes(c.id)?'✓':''}</span><b>{c.label}</b><small>{selected.includes(c.id)?'Marked for review':'Select if you would flag this'}</small></button><p>{c.text}</p>{selected.includes(c.id)&&<div className="ss-rewrite"><label>Choose a response</label><select value={rewrites[c.id]||''} disabled={trapDone} onChange={e=>setRewrites(r=>({...r,[c.id]:e.target.value}))}><option value="">Choose a drafting approach…</option>{c.options.map(([label],i)=><option value={String(i)} key={label}>{label}</option>)}</select></div>}</article>)}</div>
     {trapDone&&<div className="ss-feedback"><b>Your issue-spotting result: {trapScore} / 4</b><p>You correctly classified {trapScore} of the four clauses. Review the explanations and remember that contract interpretation depends on context and applicable law.</p>{clauses.map(c=><p key={c.id}><strong>{c.label}:</strong> {c.risk?'Worth flagging for proportionality and scope.':'Not necessarily a trap; the clause contains a useful limitation or practical exception.'} {c.options[0][1]}</p>)}</div>}
     <button className="ss-primary" onClick={trapDone?resetTrap:submitTrap} disabled={!trapDone&&seconds===120&&!selected.length}>{trapDone?'Try another round':'Submit review'} <ArrowRight size={15}/></button>
    </div>}
    {active==='objection'&&<div className="ss-content">
     <div className="ss-brief"><b>SIMULATED HEARING · FICTIONAL EVIDENCE EXERCISE</b><p>Listen to the statement as it appears in the record. Decide whether to raise an objection or let it pass. This simplified exercise is not a guide to real courtroom procedure.</p></div>
     <div className="ss-progress">STATEMENT {obIndex+1} OF {objections.length}<span>DECISION: {obAnswer?'LOCKED':obSeconds+'s'} · SCORE {obScore}/{objections.length}</span></div>
     <blockquote className="ss-testimony">“{objections[obIndex].line}”</blockquote>
     {!obAnswer?<><div className="ss-choice-row"><button onClick={()=>chooseObjection('none')}>Let it pass</button><div className="ss-ground-grid">{['leading','hearsay','relevance','speculation','argumentative'].map(g=><button key={g} onClick={()=>chooseObjection(g)}>{g}</button>)}</div></div></>:<div className="ss-feedback"><b>{obAnswer===objections[obIndex].ground&&objections[obIndex].correct?'Correct issue identified':'Consider the context'}</b><p>{objections[obIndex].why}</p><small>For this training prompt, the intended response is {objections[obIndex].ground==='none'?'let it pass':objections[obIndex].ground}.</small></div>}
     <button className="ss-primary" onClick={nextOb}>{obAnswer?'Next statement':'Skip statement'} <ArrowRight size={15}/></button>
    </div>}
    {active==='deal'&&<div className="ss-content">
     <div className="ss-brief"><b>SCENARIO · CREATOR AND BRAND NEGOTIATION</b><p>You support a fictional independent creator discussing a brand partnership. Balance the creator’s priorities, the chance of reaching an agreement and the working relationship.</p></div>
     <div className="ss-meters">{[['Client leverage','leverage'],['Deal probability','probability'],['Relationship trust','trust']].map(([label,key])=><div key={key}><span>{label}</span><b>{meters[key]}/10</b><div><i style={{width:(meters[key]*10)+'%'}}/></div></div>)}</div>
     {dealIndex<dealSteps.length?<><div className="ss-progress">NEGOTIATION {dealIndex+1} OF {dealSteps.length}</div><h4 className="ss-question">{dealSteps[dealIndex].prompt}</h4><div className="ss-options">{dealSteps[dealIndex].choices.map(ch=><button key={ch[0]} onClick={()=>makeDealChoice(ch)}>{ch[0]} <ArrowRight size={14}/></button>)}</div></>:<div className="ss-feedback"><b>Negotiation round complete</b><p>{meters.leverage>=6&&meters.probability>=5&&meters.trust>=5?'You kept several priorities in balance.':'Review the trade-offs: a strong outcome is not measured by one meter alone.'}</p>{dealNotes.map((n,i)=><p key={i}>{i+1}. {n}</p>)}</div>}
     <button className="ss-secondary" onClick={resetDeal}><RotateCcw size={14}/> Restart negotiation</button>
    </div>}
    {active==='intake'&&<div className="ss-content">
     <div className="ss-brief"><b>FICTIONAL INTAKE · UNPAID WAGES</b><p>“My employer has not paid me for some time and says my work laptop will be kept until I stop asking.” You are a student volunteer in a supervised legal-awareness exercise. Choose up to three questions before deciding what to do next.</p></div>
     <div className="ss-progress">QUESTIONS SELECTED {intakeAsked.length}/3</div>
     <div className="ss-question-list">{intakeQuestions.map(([q,why],i)=><button key={q} className={intakeAsked.includes(i)?'selected':''} disabled={!intakeAsked.includes(i)&&intakeAsked.length>=3||!!intakeResult} onClick={()=>toggleQuestion(i)}><span>{intakeAsked.includes(i)?'✓':String(i+1).padStart(2,'0')}</span><b>{q}</b><small>{intakeAsked.includes(i)?why:'Select this question'}</small></button>)}</div>
     {!intakeResult?<><h4 className="ss-question">What is the appropriate next step?</h4><div className="ss-options"><button onClick={()=>setIntakeResult('good')}>Record the facts, check urgency and refer to a qualified supervisor or appropriate local service.</button><button onClick={()=>setIntakeResult('bad')}>Promise the person that you can resolve the dispute yourself.</button><button onClick={()=>setIntakeResult('bad')}>Tell them to confront the employer immediately.</button></div></>:<div className="ss-feedback"><b>{intakeResult==='good'?'A responsible first step':'That response crosses a boundary'}</b><p>{intakeResult==='good'?'A student volunteer should listen, record relevant facts securely, identify urgency and refer the person for qualified, jurisdiction-appropriate help. Do not promise an outcome.':'Students should not promise legal outcomes or direct a person into a potentially risky confrontation. Listen, identify urgent needs and refer to qualified support.'}</p><button className="ss-secondary" onClick={resetIntake}><RotateCcw size={14}/> Start new intake</button></div>}
    </div>}
    {active==='ethics'&&<div className="ss-content">
     <div className="ss-brief"><b>ETHICS CHECK · FICTIONAL STUDENT WORKPLACE</b><p>Choose the most responsible action. These short scenarios explore integrity, confidentiality and good judgment—not a substitute for professional ethics training.</p></div>
     <div className="ss-progress">SCENARIO {ethIndex+1} OF {ethics.length}<span>RESPONSIBLE CHOICES {ethScore}</span></div>
     <h4 className="ss-question">{ethics[ethIndex].prompt}</h4>
     {!ethChoice?<div className="ss-options">{ethics[ethIndex].choices.map(c=><button key={c[0]} onClick={()=>chooseEth(c)}>{c[0]} <ArrowRight size={14}/></button>)}</div>:<div className="ss-feedback"><b>{ethChoice[1]==='sound'?'Responsible choice':'A better approach is available'}</b><p>{ethChoice[2]}</p></div>}
     <button className="ss-primary" onClick={nextEth}>{ethChoice?'Next scenario':'Move to next'} <ArrowRight size={15}/></button>
    </div>}
   </section>
  </div>
  <div className="ss-disclaimer"><ShieldAlert size={17}/><p><b>Learning boundary:</b> All people, documents and disputes in these games are fictional. The simulations simplify complex topics for student learning. They do not provide legal advice, establish professional competence or replace qualified supervision.</p></div>
 </div>
}
