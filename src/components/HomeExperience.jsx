import { useEffect, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, Compass, Eye, Scale, ShieldCheck } from 'lucide-react'
import './HomeExperience.css'

const scenes = [
  { id: 'mountain', eyebrow: 'A WIDER HORIZON', title: 'Perspective', copy: 'Look beyond the surface. Explore the ideas, institutions and choices that shape our world.', action: 'Explore Clarion' },
  { id: 'waterfall', eyebrow: 'A CLEARER UNDERSTANDING', title: 'Clarity', copy: 'Follow the questions. Find the context. Make room for thoughtful, informed dialogue.', action: 'Discover our work' },
  { id: 'biodiversity', eyebrow: 'A COMMUNITY OF IDEAS', title: 'Many perspectives.\nOne shared purpose.', copy: 'Research, learn and contribute alongside a community that values integrity and curiosity.', action: 'Meet Clarion' },
]

function LandscapeArtwork({ scene }) {
  return <svg className={`landscape-art landscape-art--${scene}`} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label={scene === 'mountain' ? 'Illustrated mountain range at sunrise' : scene === 'waterfall' ? 'Illustrated waterfall surrounded by a forest' : 'Illustrated woodland habitat with native plants and wildlife'}>
    <defs>
      <linearGradient id="sky-gradient" x1="0" y1="0" x2="0.9" y2="1"><stop stopColor="#806C79"/><stop offset=".48" stopColor="#C1A0AC"/><stop offset="1" stopColor="#4A3F4B"/></linearGradient>
      <linearGradient id="mountain-light" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#F0D9E4"/><stop offset="1" stopColor="#806C79"/></linearGradient>
      <linearGradient id="waterfall-light" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#F0D9E4" stopOpacity=".12"/><stop offset=".45" stopColor="#F0D9E4" stopOpacity=".92"/><stop offset="1" stopColor="#C1A0AC" stopOpacity=".18"/></linearGradient>
      <linearGradient id="forest-depth" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#4A3F4B"/><stop offset="1" stopColor="#16131F"/></linearGradient>
      <filter id="soft-glow"><feGaussianBlur stdDeviation="28"/></filter>
    </defs>
    <rect width="1600" height="900" fill="url(#sky-gradient)"/>
    <circle cx="1180" cy="180" r="160" fill="#F0D9E4" opacity=".32" filter="url(#soft-glow)"/>
    <g className="land-layer land-layer--far">
      <path d="M0 530L220 290 370 425 590 170 780 420 1020 205 1250 460 1450 270 1600 430V900H0Z" fill="#4A3F4B" opacity=".72"/>
      <path d="M390 405L590 170 735 385 640 345 590 286 530 367Z M870 380L1020 205 1160 415 1045 345 1010 295 970 360Z" fill="#F0D9E4" opacity=".72"/>
    </g>
    <g className="land-layer land-layer--mid">
      <path d="M0 610L180 455 350 545 570 355 760 560 990 380 1180 565 1390 405 1600 590V900H0Z" fill="#806C79"/>
      <path d="M0 690Q260 560 520 660T1050 640T1600 655V900H0Z" fill="#4A3F4B"/>
    </g>
    <g className="scene-waterfall">
      <path d="M690 330Q750 350 825 330L850 690Q780 770 705 690Z" fill="url(#waterfall-light)"/>
      <path d="M730 345L735 700M770 350L775 715M810 345L812 700" stroke="#F0D9E4" strokeWidth="8" strokeOpacity=".45"/>
      <path d="M630 700Q760 650 900 710Q1010 755 1120 725" fill="none" stroke="#C1A0AC" strokeWidth="30" strokeOpacity=".65"/>
      <ellipse cx="810" cy="720" rx="280" ry="55" fill="#F0D9E4" opacity=".2" filter="url(#soft-glow)"/>
    </g>
    <g className="scene-forest">
      <path d="M0 0H180L240 210 160 360 240 540 100 900H0ZM1600 0H1430L1360 210 1450 390 1350 600 1490 900H1600Z" fill="#16131F" opacity=".55"/>
      {[90,210,1320,1470].map((x,i)=><g key={x} transform={`translate(${x} ${i%2?40:110})`}><path d="M0 0Q-100 160 -30 320Q-100 470 0 650Q95 470 28 320Q100 150 0 0Z" fill="#4A3F4B"/><path d="M0 90L-75 210M0 150L80 250M0 250L-95 365M0 330L90 440" stroke="#C1A0AC" strokeWidth="9" strokeOpacity=".5" fill="none"/></g>)}
      <path d="M0 720Q240 610 420 740T830 710T1240 735T1600 700V900H0Z" fill="url(#forest-depth)"/>
      {[160,330,480,1120,1280,1450].map((x,i)=><g key={x} transform={`translate(${x} 0)`}><path d={`M0 850Q-90 690 ${i%2?40:-20} 610Q90 720 25 850Z`} fill="#806C79"/><path d="M5 850L-35 700M5 850L45 730" stroke="#C1A0AC" strokeWidth="5"/></g>)}
    </g>
    <g className="scene-deer" transform="translate(1120 610)">
      <path d="M0 80Q45 25 130 50L190 105 165 145 30 140Z" fill="#C1A0AC"/>
      <path d="M150 70Q180 10 210 35L235 75 200 95 180 145" fill="#C1A0AC"/>
      <path d="M195 38L185 -8M205 38L230 -5M185 0L165 -20M230 -5L248 -24" stroke="#F0D9E4" strokeWidth="7" fill="none" strokeLinecap="round"/>
      <path d="M35 135L25 220M75 138L70 220M145 135L150 220M175 125L185 210" stroke="#C1A0AC" strokeWidth="13" strokeLinecap="round"/>
      <circle cx="215" cy="65" r="5" fill="#16131F"/>
    </g>
    <g className="scene-birds" fill="none" stroke="#F0D9E4" strokeWidth="4" strokeLinecap="round" opacity=".8">
      <path d="M1180 280q22 -22 44 0q22 -22 44 0M1300 220q16 -17 32 0q16 -17 32 0M1040 245q15 -14 30 0q15 -14 30 0"/>
    </g>
    <rect width="1600" height="900" fill="#16131F" opacity=".18"/>
  </svg>
}

function DashboardCards({ onNavigate }) {
  const [flipped, setFlipped] = useState('')
  const cards = [
    {id:'mission',number:'01',label:'OUR PURPOSE',title:'Our Mission',front:'Making legal knowledge accessible and encouraging independent thought.',back:'We create opportunities for students to research, question and engage responsibly with law, justice and society.',icon:Scale},
    {id:'vision',number:'02',label:'OUR FUTURE',title:'Our Vision',front:'A youth-led space for learning, research and informed dialogue.',back:'We envision a thoughtful student community contributing to legal awareness and meaningful public understanding.',icon:Eye},
    {id:'identity',number:'03',label:'OUR IDENTITY',title:'Who We Are',front:'An independent organisation led by students with an interest in law.',back:'Clarion brings research, accessible education and responsible participation together.',icon:Compass,page:'about'},
    {id:'values',number:'04',label:'OUR PRINCIPLES',title:'Our Values',front:'Integrity, accessibility, collaboration, justice and accountability.',back:'Our principles guide our research, publication standards, community conduct and shared decisions.',icon:ShieldCheck,page:'organisation'},
  ]
  return <section className="clarion-dashboard" aria-labelledby="clarion-dashboard-title">
    <div className="clarion-dashboard-heading"><div><span className="clarion-kicker">THE CLARION PRINCIPLE</span><h2 id="clarion-dashboard-title">Purpose, shaped by <em>principle.</em></h2></div><p>Explore the ideas and commitments behind our work.</p></div>
    <div className="clarion-dashboard-cards">{cards.map((card,index)=>{const Icon=card.icon;const isFlipped=flipped===card.id;return <article className={`clarion-card-shell clarion-card-shell--${card.id}`} key={card.id} style={{'--card-index':index}}>
      <button className={`clarion-card ${isFlipped?'is-flipped':''}`} aria-expanded={isFlipped} onPointerMove={event=>{if(event.pointerType==='touch')return;const rect=event.currentTarget.getBoundingClientRect();const x=(event.clientX-rect.left)/rect.width;const y=(event.clientY-rect.top)/rect.height;event.currentTarget.style.setProperty('--card-tilt-x',`${(0.5-y)*5}deg`);event.currentTarget.style.setProperty('--card-tilt-y',`${(x-0.5)*5}deg`)}} onPointerLeave={event=>{event.currentTarget.style.removeProperty('--card-tilt-x');event.currentTarget.style.removeProperty('--card-tilt-y')}} onClick={()=>{if(isFlipped&&card.page)onNavigate(card.page);else setFlipped(isFlipped?'':card.id)}}>
        <span className="clarion-card-inner"><span className="clarion-card-face clarion-card-front"><span className="clarion-card-meta"><span>{card.label}</span><span>{card.number}</span></span><Icon size={30} strokeWidth={1.4}/><strong>{card.title}</strong><span className="clarion-card-copy">{card.front}</span><span className="clarion-card-action">Reveal more <ArrowRight size={14}/></span></span><span className="clarion-card-face clarion-card-back"><span className="clarion-card-meta"><span>{card.label}</span><span>{card.number}</span></span><strong>{card.title}</strong><span className="clarion-card-copy">{card.back}</span><span className="clarion-card-action">{card.page?'Explore section':'Close'} <ArrowRight size={14}/></span></span></span>
      </button></article>})}</div>
  </section>
}

export default function HomeExperience({ onNavigate }) {
  const [activeScene,setActiveScene] = useState(0)
  const [paused,setPaused] = useState(false)
  useEffect(() => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    if (paused || reduceMotion) return undefined
    const timer = window.setInterval(() => setActiveScene(current => (current + 1) % scenes.length), 8500)
    return () => window.clearInterval(timer)
  }, [paused])
  const changeScene = next => setActiveScene((next + scenes.length) % scenes.length)
  const scene = scenes[activeScene]
  return <>
    <section className={`clarion-landscape-hero clarion-landscape-hero--${scene.id}`} aria-label="Clarion introduction" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocus={()=>setPaused(true)} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setPaused(false)}}>
      {scenes.map((item,index)=><div className={`landscape-scene ${index===activeScene?'is-active':''}`} key={item.id} aria-hidden={index!==activeScene}><LandscapeArtwork scene={item.id}/><div className="landscape-shade"/></div>)}
      <div className="landscape-copy" key={scene.id}><span className="landscape-eyebrow">{scene.eyebrow}</span><h1>{scene.title.split('\n').map((line,index)=><span key={index}>{line}</span>)}</h1><p>{scene.copy}</p><button className="landscape-cta" onClick={()=>onNavigate(activeScene===2?'about':'journal')}>{scene.action}<ArrowRight size={16}/></button></div>
      <div className="landscape-bottom"><span>CLARION LEGAL SOCIETY</span><span>CLARITY IN THOUGHT · INTEGRITY IN JUSTICE</span></div>
      <div className="landscape-controls" aria-label="Choose homepage scene"><button aria-label="Previous scene" onClick={()=>changeScene(activeScene-1)}><ArrowLeft size={16}/></button>{scenes.map((item,index)=><button key={item.id} className={index===activeScene?'is-active':''} aria-label={`Show ${item.title.replace('\n',' ')} scene`} aria-pressed={index===activeScene} onClick={()=>changeScene(index)}/>) }<button aria-label="Next scene" onClick={()=>changeScene(activeScene+1)}><ArrowRight size={16}/></button></div>
      <a className="landscape-scroll" href="#clarion-dashboard"><span>SCROLL TO EXPLORE</span><ArrowDown size={15}/></a>
      <span className="landscape-index">0{activeScene+1} / 0{scenes.length}</span>
    </section>
    <DashboardCards onNavigate={onNavigate}/>
  </>
}
