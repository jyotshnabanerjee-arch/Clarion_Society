import { ArrowUpRight, ArrowRight, Scale, Network, BookOpen, Compass, ShieldCheck } from 'lucide-react'
import './HomeExperience.css'

const signals = [
  { icon: BookOpen, label: 'Research', detail: 'Read with context' },
  { icon: Scale, label: 'Reasoning', detail: 'Question the argument' },
  { icon: Network, label: 'Community', detail: 'Build ideas together' },
]

export default function HomeExperience({ onNavigate }) {
  return (
    <section className="v2-home">
      <div className="v2-grid-glow" aria-hidden="true" />
      <div className="v2-home-inner">
        <div className="v2-home-copy">
          <div className="v2-kicker"><span className="v2-kicker-dot" /> A YOUTH-LED LEGAL RESEARCH & AWARENESS ORGANISATION</div>
          <h1>Law is more than<br /><span>a subject.</span><br />It is a way to see<br />the world.</h1>
          <p className="v2-lede">A space for curious minds to explore law, sharpen their reasoning and understand the systems shaping society.</p>
          <div className="v2-actions">
            <button className="v2-button-primary" onClick={() => onNavigate('juris-guide')}>Start exploring <ArrowUpRight size={17} /></button>
            <button className="v2-button-text" onClick={() => onNavigate('about')}>Discover Clarion <ArrowRight size={16} /></button>
          </div>
          <div className="v2-home-meta"><span>01 / 03</span><i /><span>CLARITY IN THOUGHT. INTEGRITY IN JUSTICE.</span></div>
        </div>
        <div className="v2-visual" aria-label="Abstract legal technology network illustration">
          <div className="v2-visual-orbit orbit-one" />
          <div className="v2-visual-orbit orbit-two" />
          <div className="v2-visual-grid" />
          <div className="v2-visual-core"><Scale size={45} strokeWidth={1.2} /><span>CLARION</span><small>LEGAL SOCIETY</small></div>
          <div className="v2-node node-top"><span>01</span><b>Research</b><small>Evidence first</small></div>
          <div className="v2-node node-right"><span>02</span><b>Reason</b><small>Think critically</small></div>
          <div className="v2-node node-bottom"><span>03</span><b>Act</b><small>Learn together</small></div>
          <div className="v2-visual-caption"><span className="v2-live-dot" /> IDEAS IN MOTION <small>EST. BY STUDENTS</small></div>
        </div>
      </div>
      <div className="v2-signal-strip">
        {signals.map(({ icon: Icon, label, detail }, index) => (
          <div className="v2-signal" key={label}><span className="v2-signal-index">0{index + 1}</span><Icon size={18} /><div><b>{label}</b><small>{detail}</small></div></div>
        ))}
        <button className="v2-signal-link" onClick={() => onNavigate('practice-lab')}>Explore the platform <ArrowUpRight size={16} /></button>
      </div>
    </section>
  )
}
