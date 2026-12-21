import { useState } from 'react'
import { ArrowRight, BookOpen, FileWarning, Gavel, Handshake, MessageSquareText, ShieldAlert, ShieldCheck } from 'lucide-react'
import './SimulationSuite.css'

const modules = [
  { id: 'redlining', number: '01', title: 'Spot the Trap', subtitle: 'Contract review and issue spotting', icon: FileWarning, tag: 'CONTRACT REVIEW' },
  { id: 'advocacy', number: '02', title: 'Objection! On Your Feet', subtitle: 'Evidence and structured reasoning', icon: Gavel, tag: 'ADVOCACY' },
  { id: 'negotiation', number: '03', title: 'The Deal Table', subtitle: 'Negotiation and communication', icon: Handshake, tag: 'NEGOTIATION' },
  { id: 'intake', number: '04', title: 'Intake Triage', subtitle: 'Listening, issue mapping and referral boundaries', icon: MessageSquareText, tag: 'COMMUNICATION' },
  { id: 'ethics', number: '05', title: 'Ethical Judgment', subtitle: 'Integrity, confidentiality and responsible research', icon: ShieldAlert, tag: 'ETHICS' },
]

export default function SimulationSuite() {
  const [active, setActive] = useState('redlining')
  const selected = modules.find(item => item.id === active) || modules[0]
  const Icon = selected.icon

  return <div className="simulation-suite" data-reveal>
    <div className="ss-hero" data-reveal>
      <div className="ss-kicker">THE PRACTICE LAB / INTERACTIVE LEARNING</div>
      <h2>Think carefully. <em>Practise responsibly.</em></h2>
      <p>The Simulation Suite will host short, interactive exercises in legal research, structured reasoning and professional responsibility. Each exercise will be reviewed before it is made available.</p>
      <div className="ss-hero-meta">
        <span><ShieldCheck size={15}/> FOUNDER-REVIEWED EXERCISES</span>
        <span><BookOpen size={15}/> FIVE LEARNING FORMATS</span>
      </div>
    </div>
    <div className="ss-layout">
      <aside className="ss-menu" aria-label="Simulation formats">
        {modules.map(item => {
          const ModuleIcon = item.icon
          return <button type="button" data-reveal key={item.id} className={active === item.id ? 'ss-menu-item active' : 'ss-menu-item'} onClick={() => setActive(item.id)} aria-pressed={active === item.id}>
            <span className="ss-menu-num">{item.number}</span>
            <ModuleIcon size={19}/>
            <span><b>{item.title}</b><small>{item.subtitle}</small></span>
            <ArrowRight size={15}/>
          </button>
        })}
      </aside>
      <section className="ss-game" aria-live="polite">
        <div className="ss-game-head">
          <span>{selected.number} / {selected.tag}</span>
          <h3>{selected.title}</h3>
          <p>{selected.subtitle}</p>
        </div>
        <div className="ss-empty" data-reveal>
          <span className="ss-empty-icon"><Icon size={25}/></span>
          <span className="ss-kicker">IN PREPARATION</span>
          <h4>This exercise has not been published yet.</h4>
          <p>Clarion will add the exercise after its instructions, sources and learning boundaries have been reviewed. No sample case or unapproved learning material is displayed here.</p>
        </div>
      </section>
    </div>
    <div className="ss-disclaimer"><ShieldAlert size={17}/><p><b>Learning boundary:</b> Practice Lab exercises are educational activities, not legal advice, professional certification or a substitute for qualified supervision.</p></div>
  </div>
}
