import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Compass, Eye, Scale, ShieldCheck } from 'lucide-react'
import './HomeExperience.css'

function CourtroomArtwork() {
  return <svg className="intro-artwork courtroom-artwork" viewBox="0 0 1100 650" role="img" aria-label="Illustrated classical courtroom with columns and a central judge's bench">
    <defs>
      <linearGradient id="court-wall" x2="0" y2="1"><stop stopColor="#105666"/><stop offset="1" stopColor="#0A3323"/></linearGradient>
      <linearGradient id="court-light" x2="0" y2="1"><stop stopColor="#F7F4D5" stopOpacity=".42"/><stop offset="1" stopColor="#839958" stopOpacity="0"/></linearGradient>
    </defs>
    <rect width="1100" height="650" fill="url(#court-wall)"/>
    <path d="M0 0H1100V70L550 165 0 70Z" fill="#0A3323"/>
    <path d="M0 90L550 180 1100 90V110L550 205 0 110Z" fill="#839958" opacity=".48"/>
    <path d="M0 120H1100V145H0Z" fill="#D3968C" opacity=".5"/>
    {[90,300,800,1010].map(x=><g key={x} transform={`translate(${x} 0)`}><rect x="-30" y="130" width="60" height="390" rx="8" fill="#F7F4D5" opacity=".1"/><path d="M-48 145Q0 92 48 145Z" fill="#839958"/><rect x="-44" y="145" width="88" height="12" fill="#D3968C" opacity=".8"/><rect x="-43" y="510" width="86" height="20" fill="#839958"/></g>)}
    <path d="M180 170H920V430H180Z" fill="#0A3323" stroke="#839958" strokeWidth="3"/>
    <path d="M220 205H880V400H220Z" fill="#105666" stroke="#D3968C" strokeOpacity=".55"/>
    <path d="M350 400H750V475H350Z" fill="#0A3323" stroke="#839958" strokeWidth="3"/>
    <path d="M280 475H820V520H280Z" fill="#839958"/>
    <path d="M0 550Q550 475 1100 550V650H0Z" fill="#0A3323"/>
    <path d="M0 590Q550 520 1100 590" fill="none" stroke="#D3968C" strokeOpacity=".6" strokeWidth="2"/>
    <path d="M550 0V250" stroke="url(#court-light)" strokeWidth="180" opacity=".35"/>
    <g fill="#F7F4D5" opacity=".75"><circle cx="550" cy="210" r="5"/><circle cx="520" cy="245" r="3"/><circle cx="580" cy="270" r="4"/></g>
  </svg>
}

function JusticeArtwork() {
  return <svg className="intro-artwork justice-artwork" viewBox="0 0 600 650" role="img" aria-label="Illustration of Lady Justice holding balanced scales">
    <defs><linearGradient id="justice-cloak" x2="1" y2="1"><stop stopColor="#839958"/><stop offset="1" stopColor="#105666"/></linearGradient></defs>
    <circle cx="300" cy="300" r="245" fill="#105666" opacity=".42"/>
    <circle cx="300" cy="300" r="205" fill="none" stroke="#839958" strokeOpacity=".55" strokeWidth="2"/>
    <g className="justice-scale-beam"><path d="M300 100V190M300 145L160 180M300 145L440 180" stroke="#F7F4D5" strokeWidth="7" strokeLinecap="round"/><path d="M110 180H490" stroke="#F7F4D5" strokeWidth="5" strokeLinecap="round"/></g>
    <g className="justice-scale-left"><path d="M160 180L125 285Q160 315 195 285Z" fill="#D3968C" fillOpacity=".88" stroke="#F7F4D5" strokeWidth="3"/></g>
    <g className="justice-scale-right"><path d="M440 180L405 285Q440 315 475 285Z" fill="#D3968C" fillOpacity=".88" stroke="#F7F4D5" strokeWidth="3"/></g>
    <circle cx="300" cy="205" r="48" fill="#D3968C"/>
    <path d="M247 199Q300 125 353 199L340 223H260Z" fill="#0A3323"/>
    <path d="M254 207H346" stroke="#F7F4D5" strokeWidth="8" strokeLinecap="round"/>
    <path className="justice-cloak" d="M218 278Q300 245 382 278L430 520H170Z" fill="url(#justice-cloak)" stroke="#F7F4D5" strokeOpacity=".7" strokeWidth="3"/>
    <path d="M300 255V515M250 295L300 385L350 295" fill="none" stroke="#F7F4D5" strokeOpacity=".72" strokeWidth="4"/>
    <path className="justice-arms" d="M190 350L130 470M410 350L470 470" stroke="#D3968C" strokeWidth="15" strokeLinecap="round"/>
    <path d="M130 470L110 530M470 470L490 530" stroke="#F7F4D5" strokeWidth="5" strokeLinecap="round"/>
    <path d="M240 520H360L390 565H210Z" fill="#0A3323" stroke="#839958" strokeWidth="3"/>
    <path d="M180 575H420" stroke="#D3968C" strokeWidth="8" strokeLinecap="round"/>
  </svg>
}

function HomeIntro() {
  const [scene, setScene] = useState(0)
  const [visible, setVisible] = useState(() => !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
  const skipRef = useRef(null)

  useEffect(() => {
    if (!visible) return undefined
    const schedule = [[1, 3900], [2, 7600], ['close', 11200]]
    const timers = schedule.map(([next, delay]) => window.setTimeout(() => {
      if (next === 'close') setVisible(false)
      else setScene(next)
    }, delay))
    return () => timers.forEach(window.clearTimeout)
  }, [visible])

  useEffect(() => {
    if (!visible) return undefined
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    skipRef.current?.focus()
    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        setVisible(false)
      } else if (event.key === 'Tab') {
        event.preventDefault()
        skipRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus()
    }
  }, [visible])

  if (!visible) return null
  return <div className={`clarion-intro clarion-intro--scene-${scene}`} role="dialog" aria-modal="true" aria-label="Clarion Legal Society introduction">
    <div className="intro-grain" aria-hidden="true"/>
    <div className="intro-scene intro-scene--court"><CourtroomArtwork/><div className="intro-scene-copy"><span>THE PURSUIT OF JUSTICE</span><h2>A place for<br/><em>reason and principle.</em></h2></div></div>
    <div className="intro-scene intro-scene--justice"><JusticeArtwork/><div className="intro-scene-copy"><span>JUSTICE · BALANCE · INTEGRITY</span><h2>Guided by<br/><em>principle.</em></h2></div></div>
    <div className="intro-scene intro-scene--identity"><div className="intro-identity-mark"><Scale size={38} strokeWidth={1}/></div><span className="intro-identity-kicker">A STUDENT-LED LEGAL RESEARCH & AWARENESS ORGANISATION</span><h1>CLARION</h1><p>LEGAL SOCIETY</p><div className="intro-identity-rule"/><strong>Clarity in thought. Integrity in justice.</strong></div>
    <div className="intro-progress" aria-hidden="true"><span className={scene>=0?'active':''}/><span className={scene>=1?'active':''}/><span className={scene>=2?'active':''}/></div>
    <button ref={skipRef} className="intro-skip" onClick={()=>setVisible(false)}>Skip introduction <ArrowRight size={15}/></button>
  </div>
}

const dashboardCards = [
  {id:'mission',number:'01',label:'OUR PURPOSE',title:'Our Mission',front:'Making legal knowledge accessible and encouraging independent thought.',back:'We create opportunities for students to research, question and engage responsibly with law, justice and society.',icon:Scale},
  {id:'vision',number:'02',label:'OUR FUTURE',title:'Our Vision',front:'A youth-led space for learning, research and informed dialogue.',back:'We envision a thoughtful student community contributing to legal awareness and meaningful public understanding.',icon:Eye},
  {id:'identity',number:'03',label:'OUR IDENTITY',title:'Who We Are',front:'An independent organisation led by students with a profound interest in law.',back:'Clarion brings research, accessible education and responsible participation together.',icon:Compass,page:'about'},
  {id:'values',number:'04',label:'OUR PRINCIPLES',title:'Our Values',front:'Integrity, accessibility, collaboration, justice and accountability.',back:'Our principles guide our research, publication standards, community conduct and shared decisions.',icon:ShieldCheck,page:'organisation'},
]

function DashboardCards({ onNavigate }) {
  const [flipped, setFlipped] = useState('')
  return <section className="clarion-dashboard" aria-labelledby="clarion-dashboard-title">
    <div className="clarion-dashboard-heading"><div><span className="clarion-kicker">THE CLARION PRINCIPLE</span><h2 id="clarion-dashboard-title">Purpose, shaped by <em>principle.</em></h2></div><p>Explore the ideas and commitments behind our work.</p></div>
    <div className="clarion-dashboard-cards">
      {dashboardCards.map((card,index)=>{
        const Icon=card.icon
        const isFlipped=flipped===card.id
        return <article className={`clarion-card-shell clarion-card-shell--${card.id}`} key={card.id} style={{'--card-index':index}}>
          <button className={`clarion-card ${isFlipped?'is-flipped':''}`} aria-expanded={isFlipped} onPointerMove={event=>{if(event.pointerType==='touch')return;const rect=event.currentTarget.getBoundingClientRect();const x=(event.clientX-rect.left)/rect.width;const y=(event.clientY-rect.top)/rect.height;event.currentTarget.style.setProperty('--card-tilt-x',`${(0.5-y)*5}deg`);event.currentTarget.style.setProperty('--card-tilt-y',`${(x-0.5)*5}deg`)}} onPointerLeave={event=>{event.currentTarget.style.removeProperty('--card-tilt-x');event.currentTarget.style.removeProperty('--card-tilt-y')}} onClick={()=>{if(isFlipped&&card.page)onNavigate(card.page);else setFlipped(isFlipped?'':card.id)}}>
            <span className="clarion-card-inner">
              <span className="clarion-card-face clarion-card-front"><span className="clarion-card-meta"><span>{card.label}</span><span>{card.number}</span></span><Icon size={30} strokeWidth={1.4}/><strong>{card.title}</strong><span className="clarion-card-copy">{card.front}</span><span className="clarion-card-action">Reveal more <ArrowRight size={14}/></span></span>
              <span className="clarion-card-face clarion-card-back"><span className="clarion-card-meta"><span>{card.label}</span><span>{card.number}</span></span><strong>{card.title}</strong><span className="clarion-card-copy">{card.back}</span><span className="clarion-card-action">{card.page?'Explore section':'Close'} <ArrowRight size={14}/></span></span>
            </span>
          </button>
        </article>
      })}
    </div>
  </section>
}

export default function HomeExperience({ onNavigate }) {
  return <><HomeIntro/><DashboardCards onNavigate={onNavigate}/></>
}
