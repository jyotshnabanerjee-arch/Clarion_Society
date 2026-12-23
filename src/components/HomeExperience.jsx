import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, Compass, Eye, Scale, ShieldCheck } from 'lucide-react'
import './HomeExperience.css'

function CourtroomArtwork() {
  return <svg className="intro-artwork courtroom-artwork" viewBox="0 0 1100 650" role="img" aria-label="Illustrated classical courtroom with columns and a central judge's bench">
    <defs>
      <linearGradient id="court-wall" x2="0" y2="1"><stop stopColor="#710927"/><stop offset="1" stopColor="#2D2C4A"/></linearGradient>
      <linearGradient id="court-light" x2="0" y2="1"><stop stopColor="#D9C3A6" stopOpacity=".42"/><stop offset="1" stopColor="#92643E" stopOpacity="0"/></linearGradient>
    </defs>
    <rect width="1100" height="650" fill="url(#court-wall)"/>
    <path d="M0 0H1100V70L550 165 0 70Z" fill="#2D2C4A"/>
    <path d="M0 90L550 180 1100 90V110L550 205 0 110Z" fill="#92643E" opacity=".48"/>
    <path d="M0 120H1100V145H0Z" fill="#710927" opacity=".5"/>
    {[90,300,800,1010].map(x=><g key={x} transform={`translate(${x} 0)`}><rect x="-30" y="130" width="60" height="390" rx="8" fill="#D9C3A6" opacity=".1"/><path d="M-48 145Q0 92 48 145Z" fill="#92643E"/><rect x="-44" y="145" width="88" height="12" fill="#710927" opacity=".8"/><rect x="-43" y="510" width="86" height="20" fill="#92643E"/></g>)}
    <path d="M180 170H920V430H180Z" fill="#2D2C4A" stroke="#92643E" strokeWidth="3"/>
    <path d="M220 205H880V400H220Z" fill="#2D2C4A" stroke="#710927" strokeOpacity=".55"/>
    <path d="M350 400H750V475H350Z" fill="#2D2C4A" stroke="#92643E" strokeWidth="3"/>
    <path d="M280 475H820V520H280Z" fill="#92643E"/>
    <path d="M0 550Q550 475 1100 550V650H0Z" fill="#2D2C4A"/>
    <path d="M0 590Q550 520 1100 590" fill="none" stroke="#710927" strokeOpacity=".6" strokeWidth="2"/>
    <path d="M550 0V250" stroke="url(#court-light)" strokeWidth="180" opacity=".35"/>
    <g fill="#D9C3A6" opacity=".75"><circle cx="550" cy="210" r="5"/><circle cx="520" cy="245" r="3"/><circle cx="580" cy="270" r="4"/></g>
  </svg>
}

function JusticeArtwork() {
  return <svg className="intro-artwork justice-artwork" viewBox="0 0 600 650" role="img" aria-label="Illustration of Lady Justice holding balanced scales">
    <defs><linearGradient id="justice-cloak" x2="1" y2="1"><stop stopColor="#92643E"/><stop offset="1" stopColor="#2D2C4A"/></linearGradient></defs>
    <circle cx="300" cy="300" r="245" fill="#710927" opacity=".22"/>
    <circle cx="300" cy="300" r="205" fill="none" stroke="#92643E" strokeOpacity=".55" strokeWidth="2"/>
    <g className="justice-scale-beam"><path d="M300 100V190M300 145L160 180M300 145L440 180" stroke="#D9C3A6" strokeWidth="7" strokeLinecap="round"/><path d="M110 180H490" stroke="#D9C3A6" strokeWidth="5" strokeLinecap="round"/></g>
    <g className="justice-scale-left"><path d="M160 180L125 285Q160 315 195 285Z" fill="#92643E" fillOpacity=".88" stroke="#D9C3A6" strokeWidth="3"/></g>
    <g className="justice-scale-right"><path d="M440 180L405 285Q440 315 475 285Z" fill="#92643E" fillOpacity=".88" stroke="#D9C3A6" strokeWidth="3"/></g>
    <circle cx="300" cy="205" r="48" fill="#92643E"/>
    <path d="M247 199Q300 125 353 199L340 223H260Z" fill="#2D2C4A"/>
    <path d="M254 207H346" stroke="#D9C3A6" strokeWidth="8" strokeLinecap="round"/>
    <path className="justice-cloak" d="M218 278Q300 245 382 278L430 520H170Z" fill="url(#justice-cloak)" stroke="#D9C3A6" strokeOpacity=".7" strokeWidth="3"/>
    <path d="M300 255V515M250 295L300 385L350 295" fill="none" stroke="#D9C3A6" strokeOpacity=".72" strokeWidth="4"/>
    <path className="justice-arms" d="M190 350L130 470M410 350L470 470" stroke="#92643E" strokeWidth="15" strokeLinecap="round"/>
    <path d="M130 470L110 530M470 470L490 530" stroke="#D9C3A6" strokeWidth="5" strokeLinecap="round"/>
    <path d="M240 520H360L390 565H210Z" fill="#2D2C4A" stroke="#92643E" strokeWidth="3"/>
    <path d="M180 575H420" stroke="#710927" strokeWidth="8" strokeLinecap="round"/>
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


const scenes = [
  { id: 'mountain', eyebrow: 'A WIDER HORIZON', title: 'Perspective', copy: 'Look beyond the surface. Explore the ideas, institutions and choices that shape our world.', action: 'Explore Clarion' },
  { id: 'waterfall', eyebrow: 'A CLEARER UNDERSTANDING', title: 'Tranquility', copy: 'Follow the questions. Find the context. Make room for thoughtful, informed dialogue.', action: 'Discover our work' },
  { id: 'biodiversity', eyebrow: 'A COMMUNITY OF IDEAS', title: 'Many perspectives.\nOne shared purpose.', copy: 'Research, learn and contribute alongside a community that values integrity and curiosity.', action: 'Meet Clarion' },
]

function LandscapeArtwork({ scene }) {
  return <svg className={`landscape-art landscape-art--${scene}`} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label={scene === 'mountain' ? 'Illustrated mountain range at sunrise' : scene === 'waterfall' ? 'Illustrated waterfall surrounded by a forest' : 'Illustrated underwater biodiversity scene with fish, coral and sea plants'}>
    <defs>
      <linearGradient id="sky-gradient" x1="0" y1="0" x2="0.9" y2="1"><stop stopColor="#92643E"/><stop offset=".48" stopColor="#D9C3A6"/><stop offset="1" stopColor="#2D2C4A"/></linearGradient>
      <linearGradient id="mountain-light" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#D9C3A6"/><stop offset="1" stopColor="#92643E"/></linearGradient>
      <linearGradient id="waterfall-light" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#D9C3A6" stopOpacity=".12"/><stop offset=".45" stopColor="#D9C3A6" stopOpacity=".92"/><stop offset="1" stopColor="#D9C3A6" stopOpacity=".18"/></linearGradient>
      <linearGradient id="forest-depth" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#2D2C4A"/><stop offset="1" stopColor="#2D2C4A"/></linearGradient>
      <filter id="soft-glow"><feGaussianBlur stdDeviation="28"/></filter>
    </defs>
    <rect width="1600" height="900" fill="url(#sky-gradient)"/>
    <circle cx="1180" cy="180" r="160" fill="#D9C3A6" opacity=".32" filter="url(#soft-glow)"/>
    <g className="land-layer land-layer--far">
      <path d="M0 530L220 290 370 425 590 170 780 420 1020 205 1250 460 1450 270 1600 430V900H0Z" fill="#2D2C4A" opacity=".72"/>
      <path d="M390 405L590 170 735 385 640 345 590 286 530 367Z M870 380L1020 205 1160 415 1045 345 1010 295 970 360Z" fill="#D9C3A6" opacity=".72"/>
    </g>
    <g className="land-layer land-layer--mid">
      <path d="M0 610L180 455 350 545 570 355 760 560 990 380 1180 565 1390 405 1600 590V900H0Z" fill="#92643E"/>
      <path d="M0 690Q260 560 520 660T1050 640T1600 655V900H0Z" fill="#2D2C4A"/>
    </g>
    <g className="scene-waterfall">
      <path d="M690 330Q750 350 825 330L850 690Q780 770 705 690Z" fill="url(#waterfall-light)"/>
      <path d="M730 345L735 700M770 350L775 715M810 345L812 700" stroke="#D9C3A6" strokeWidth="8" strokeOpacity=".45"/>
      <path d="M630 700Q760 650 900 710Q1010 755 1120 725" fill="none" stroke="#D9C3A6" strokeWidth="30" strokeOpacity=".65"/>
      <ellipse cx="810" cy="720" rx="280" ry="55" fill="#D9C3A6" opacity=".2" filter="url(#soft-glow)"/>
    </g>
    <g className="scene-forest">
      <path d="M0 0H180L240 210 160 360 240 540 100 900H0ZM1600 0H1430L1360 210 1450 390 1350 600 1490 900H1600Z" fill="#2D2C4A" opacity=".55"/>
      {[90,210,1320,1470].map((x,i)=><g key={x} transform={`translate(${x} ${i%2?40:110})`}><path d="M0 0Q-100 160 -30 320Q-100 470 0 650Q95 470 28 320Q100 150 0 0Z" fill="#2D2C4A"/><path d="M0 90L-75 210M0 150L80 250M0 250L-95 365M0 330L90 440" stroke="#D9C3A6" strokeWidth="9" strokeOpacity=".5" fill="none"/></g>)}
      <path d="M0 720Q240 610 420 740T830 710T1240 735T1600 700V900H0Z" fill="url(#forest-depth)"/>
      {[160,330,480,1120,1280,1450].map((x,i)=><g key={x} transform={`translate(${x} 0)`}><path d={`M0 850Q-90 690 ${i%2?40:-20} 610Q90 720 25 850Z`} fill="#92643E"/><path d="M5 850L-35 700M5 850L45 730" stroke="#D9C3A6" strokeWidth="5"/></g>)}
    </g>
    <g className="scene-deer" transform="translate(1120 610)">
      <path d="M0 80Q45 25 130 50L190 105 165 145 30 140Z" fill="#D9C3A6"/>
      <path d="M150 70Q180 10 210 35L235 75 200 95 180 145" fill="#D9C3A6"/>
      <path d="M195 38L185 -8M205 38L230 -5M185 0L165 -20M230 -5L248 -24" stroke="#D9C3A6" strokeWidth="7" fill="none" strokeLinecap="round"/>
      <path d="M35 135L25 220M75 138L70 220M145 135L150 220M175 125L185 210" stroke="#D9C3A6" strokeWidth="13" strokeLinecap="round"/>
      <circle cx="215" cy="65" r="5" fill="#2D2C4A"/>
    </g>
    <g className="scene-birds" fill="none" stroke="#D9C3A6" strokeWidth="4" strokeLinecap="round" opacity=".8">
      <path d="M1180 280q22 -22 44 0q22 -22 44 0M1300 220q16 -17 32 0q16 -17 32 0M1040 245q15 -14 30 0q15 -14 30 0"/>
    </g>
    <g className="scene-underwater">
      <rect width="1600" height="900" fill="#2D2C4A" opacity=".62"/>
      <path d="M0 0H1600V900H0Z" fill="#2D2C4A" opacity=".18"/>
      <g className="underwater-rays" stroke="#D9C3A6" strokeOpacity=".24" strokeWidth="34">
        <path d="M300 0L520 560M720 0L820 520M1160 0L1030 560M1450 0L1250 520"/>
      </g>
      <path d="M0 720Q220 650 420 730T830 715T1230 725T1600 690V900H0Z" fill="#2D2C4A"/>
      <g className="underwater-kelp" fill="none" stroke="#92643E" strokeWidth="18" strokeLinecap="round">
        <path d="M100 900Q70 760 145 650Q185 585 155 500M170 900Q230 780 210 690Q195 610 260 540M1390 900Q1320 760 1385 650Q1435 590 1400 490M1490 900Q1540 790 1490 700Q1460 620 1530 550"/>
      </g>
      <g className="underwater-coral" fill="none" stroke="#710927" strokeWidth="15" strokeLinecap="round">
        <path d="M420 820L420 700M420 750L360 690M420 770L485 700M1180 820L1180 700M1180 760L1120 700M1180 770L1240 690"/>
      </g>
      <g className="underwater-fish underwater-fish--one" fill="#D9C3A6" stroke="#710927" strokeWidth="5">
        <path d="M590 390Q680 315 780 390Q680 465 590 390Z"/><path d="M590 390L535 350V430Z"/><circle cx="735" cy="380" r="7" fill="#2D2C4A" stroke="none"/>
      </g>
      <g className="underwater-fish underwater-fish--two" fill="#92643E" stroke="#D9C3A6" strokeWidth="4">
        <path d="M1030 540Q1100 485 1170 540Q1100 595 1030 540Z"/><path d="M1030 540L990 505V575Z"/><circle cx="1135" cy="532" r="6" fill="#D9C3A6" stroke="none"/>
      </g>
      <g className="underwater-bubbles" fill="none" stroke="#D9C3A6" strokeOpacity=".65" strokeWidth="4">
        <circle cx="310" cy="470" r="12"/><circle cx="350" cy="390" r="7"/><circle cx="1280" cy="430" r="10"/><circle cx="1320" cy="340" r="6"/><circle cx="900" cy="260" r="8"/>
      </g>
    </g>
    <rect width="1600" height="900" fill="#2D2C4A" opacity=".18"/>
  </svg>
}

function DashboardCards({ onNavigate }) {
  const [flipped, setFlipped] = useState('')
  const cards = [
    {id:'mission',number:'01',label:'OUR PURPOSE',title:'Our Mission',front:'Making legal knowledge accessible and encouraging independent thought.',back:'We create opportunities for students to research, question and engage responsibly with law, justice and society.',icon:Scale},
    {id:'vision',number:'02',label:'OUR FUTURE',title:'Our Vision',front:'A youth-led space for learning, research and informed dialogue.',back:'We envision a thoughtful student community contributing to legal awareness and meaningful public understanding.',icon:Eye},
    {id:'identity',number:'03',label:'OUR IDENTITY',title:'Who We Are',front:'An independent organisation led by students with an interest in law.',back:'Clarion brings research, accessible education and responsible participation together.',icon:Compass,page:'organisation'},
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
    <HomeIntro/>
    <section className={`clarion-landscape-hero clarion-landscape-hero--${scene.id}`} aria-label="Clarion introduction" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocus={()=>setPaused(true)} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setPaused(false)}}>
      {scenes.map((item,index)=><div className={`landscape-scene ${index===activeScene?'is-active':''}`} key={item.id} aria-hidden={index!==activeScene}><LandscapeArtwork scene={item.id}/><div className="landscape-shade"/></div>)}
      <div className="landscape-copy" key={scene.id}><span className="landscape-eyebrow">{scene.eyebrow}</span><h1>{scene.title.split('\n').map((line,index)=><span key={index}>{line}</span>)}</h1><p>{scene.copy}</p><button className="landscape-cta" onClick={()=>onNavigate(activeScene===2?'organisation':'journal')}>{scene.action}<ArrowRight size={16}/></button></div>
      <div className="landscape-bottom"><span>CLARION LEGAL SOCIETY</span><span>CLARITY IN THOUGHT · INTEGRITY IN JUSTICE</span></div>
      <div className="landscape-controls" aria-label="Choose homepage scene"><button aria-label="Previous scene" onClick={()=>changeScene(activeScene-1)}><ArrowLeft size={16}/></button>{scenes.map((item,index)=><button key={item.id} className={index===activeScene?'is-active':''} aria-label={`Show ${item.title.replace('\n',' ')} scene`} aria-pressed={index===activeScene} onClick={()=>changeScene(index)}/>) }<button aria-label="Next scene" onClick={()=>changeScene(activeScene+1)}><ArrowRight size={16}/></button></div>
      <a className="landscape-scroll" href="#clarion-dashboard"><span>SCROLL TO EXPLORE</span><ArrowDown size={15}/></a>
      <span className="landscape-index">0{activeScene+1} / 0{scenes.length}</span>
    </section>
    <DashboardCards onNavigate={onNavigate}/>
  </>
}
