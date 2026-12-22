import { useState } from 'react'
import { ArrowUpRight, BookOpen, FileSearch, Scale, Users, ShieldCheck, ClipboardList } from 'lucide-react'
import './PracticeLab.css'
import SimulationSuite from './SimulationSuite'

const groups = [
  { number:'01', title:'Real-World Work & Simulation Labs', eyebrow:'LEARN BY DOING', intro:'Structured exercises that turn legal concepts into practical research, writing and problem-solving.', items:[
    ['Case Drops','Monthly fictional or carefully anonymised client-style briefs. Student teams can prepare research memos, clause revisions or presentations, followed by constructive mentor feedback.','Fictional scenarios will be the default. Any real-world material must be anonymised and cleared for educational use.'],
    ['Contract Redlining & Clause Teardowns','Side-by-side explanations of sample NDAs, software terms, employment agreements and lease clauses, with reader challenges to identify unclear or unfair wording.','Use sample or appropriately licensed documents; this is a learning exercise, not contract review for real clients.'],
    ['Policy & Regulatory Commentaries','Concise student briefs examining draft legislation, consultation papers and regulatory proposals from the perspective of a committee or public-interest group.','Each commentary should link primary sources, distinguish fact from opinion and state its publication date.'],
    ['Arbitration & Mediation Playbooks','Practice packs with fictional facts, role cards, exhibits and preparation prompts for short, supervised negotiation or dispute-resolution rounds.','All rounds are simulations. No real dispute or confidential case material should be submitted.']
  ]},
  { number:'02', title:'Practitioner Insights', eyebrow:'BEYOND THE TEXTBOOK', intro:'Learn how legal and policy work is approached by people working in the field.', items:[
    ['Annotated Practitioner Portfolios','Sanitised examples of memo structures, negotiation checklists and brief outlines, annotated by lawyers, policy professionals and legal designers.','Contributors must confirm they have permission to share the material and remove client, employer and personal information.'],
    ['Deal & Case Autopsies','Post-event analysis of notable disputes, settlements, transactions and regulatory decisions, focusing on strategy, constraints and lessons.','Commentary should rely on public sources and avoid presenting speculation as fact.'],
    ['Office Hours & AMA Archives','Recorded or written Q&As with practitioners, indexed around practical questions about legal careers, research, advocacy and professional life.','Participation is educational; answers are not individual legal advice or promises of career outcomes.'],
    ['Courtroom & Hearing Field Notes','First-hand reflections on the process, preparation and public-facing procedure at courts, tribunals and legal-awareness events.','Only publish observations gathered lawfully and respectfully. Do not identify parties or disclose restricted proceedings.']
  ]},
  { number:'03', title:'Community & Legal Engagement', eyebrow:'LAW IN EVERYDAY LIFE', intro:'Make legal knowledge easier to understand and connect research with community needs.', items:[
    ['Know-Your-Rights Explainers','Plain-language guides about everyday issues such as rental deposits, consumer refunds, digital consent and work-related terms.','Guides should be jurisdiction-specific, dated, source-checked and reviewed before publication. They explain general information, not a person’s legal options.'],
    ['Clinic & Fieldwork Logs','Reflective accounts of student-led awareness activities, workshops and approved clinic observations, with emphasis on communication and ethical listening.','Students must have appropriate permission and supervision. Never publish identifiable stories or personal data without informed consent.'],
    ['Cross-Disciplinary Collaborations','Joint projects with computing, design, business and journalism students on topics such as AI governance, fintech, data rights and public-interest explainers.','Credit every contributor and explain methods, sources and limitations.']
  ]},
  { number:'04', title:'Portfolio & Career Proof', eyebrow:'SHOW THE WORK', intro:'Help students document what they have researched, created and contributed with clarity and integrity.', items:[
    ['Contributor Dossiers','A public or exportable profile of approved publications, projects, editorial contributions and verified participation.','Only work reviewed and confirmed by Clarion should carry a verification label. Students control what profile information is public.'],
    ['Editorial & Peer-Review Roles','Recognised contribution roles such as Fact-Checker, Citation Editor, Case Lead and Interviewer, with clear descriptions of responsibilities.','Badges reflect completed work and review standards, not legal qualifications or professional accreditation.'],
    ['Internship & Fellowship Field Guides','Practical, experience-based notes about applications, preparation, workplace expectations and making the most of early opportunities.','No paid-placement guarantees, unverifiable rankings or endorsements disguised as independent advice.'],
    ['Student Project Showcases','A gallery for student-built legal-tech prototypes, datasets, surveys, research posters and visual explainers.','Showcase entries should include authorship, methodology, data permissions and any limitations.']
  ]}
]

export default function PracticeLab({ articles = [], onOpenArticle = () => {}, onSubmit = () => {}, canSubmit = false }) {
  const [expanded, setExpanded] = useState('Case Drops')
  return <div className="practice-lab" data-reveal>
    <div className="pl-intro">
      <div className="pl-intro-mark"><Scale size={34} strokeWidth={1.2}/></div>
      <div><span className="pl-kicker">CLARION / APPLIED LEARNING</span><h2>From legal curiosity to <em>practical capability.</em></h2><p>The Practice Lab brings together simulations, practitioner perspectives, community-facing learning and student work worth showcasing. It is designed as an educational space where students learn by researching, making, reflecting and collaborating.</p></div>
    </div>
    <div className="pl-principles"><span><ShieldCheck size={17}/> Educational, not legal advice</span><span><FileSearch size={17}/> Source-led and reviewed</span><span><Users size={17}/> Collaborative by design</span></div>
    <section className="pl-simulations"><div className="pl-group-head"><span>INTERACTIVE PRACTICE / 05 SIMULATORS</span><h2>Enter the <em>Simulation Suite.</em></h2><p>Choose a scenario, make your decisions and learn from the consequences. These short exercises are designed to be replayed.</p></div><SimulationSuite/></section>
    <section className="pl-published-resources" data-reveal>
      <div className="pl-group-head"><span>CLARION / PUBLISHED RESOURCES</span><h2>Research and work <em>from the community.</em></h2><p>Reviewed Practice Lab resources will appear here when the editorial team publishes them. No unapproved material is displayed.</p></div>
      {canSubmit && <button type="button" className="pl-submit-btn" onClick={onSubmit}>Submit work for review <ArrowUpRight size={15}/></button>}
      {articles.length ? <div className="pl-resource-grid">{articles.map(article => <article className="pl-resource-card" data-reveal key={article.id}>
        <span className="pl-kicker">{article.jurisdiction || 'Jurisdiction not specified'}{article.last_checked_at ? ' · Sources checked '+article.last_checked_at : ''}</span>
        <h3>{article.title}</h3>
        <p>{article.summary || 'Open this resource to read the full publication.'}</p>
        <button type="button" onClick={() => onOpenArticle(article)}>Read resource <ArrowUpRight size={14}/></button>
      </article>)}</div> : <div className="pl-resource-empty"><BookOpen size={22}/><h3>No Practice Lab resources have been published yet.</h3><p>Approved research, practitioner resources and learning materials will appear here after they are uploaded and reviewed.</p></div>}
    </section>
    {groups.map(group => <section className="pl-group" data-reveal key={group.number}>
      <div className="pl-group-head"><span>{group.number} / {group.eyebrow}</span><h2>{group.title}</h2><p>{group.intro}</p></div>
      <div className="pl-items">{group.items.map(([title,description,guardrail],index) => <article data-reveal className={expanded===title?'pl-item expanded':'pl-item'} key={title}>
        <button className="pl-item-toggle" onClick={()=>setExpanded(expanded===title?'':title)} aria-expanded={expanded===title}>
          <span className="pl-item-index">{String(index+1).padStart(2,'0')}</span><span className="pl-item-title">{title}</span><span className="pl-item-arrow"><ArrowUpRight size={17}/></span>
        </button>
        <p>{description}</p>
        {expanded===title && <div className="pl-guardrail"><ShieldCheck size={15}/><span>{guardrail}</span></div>}
      </article>)}</div>
    </section>)}
    <section className="pl-roadmap"><div><span className="pl-kicker">BUILT RESPONSIBLY</span><h2>Start with a strong <em>foundation.</em></h2><p>The first release establishes the Practice Lab’s structure and editorial standards. Interactive case submissions, contributor dossiers, practitioner uploads, event registration and peer-review workflows can be introduced in later stages once their moderation, privacy and verification processes are ready.</p></div><div className="pl-roadmap-note"><ClipboardList size={24}/><strong>Our publication standard</strong><span>Every public resource should be accurate, properly sourced, respectful of confidentiality and approved through Clarion’s editorial process.</span></div></section>
  </div>
}
