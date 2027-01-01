'use client'

import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { LazyMotion, domAnimation, m, useReducedMotion } from 'framer-motion'
import {
  ArrowUpRight, ArrowRight, ArrowLeft, Books, Check, Drop, Exam, FloppyDisk,
  Gauge, Info, LinkSimple, Printer, Table, Waveform, X, BookOpen,
} from '@phosphor-icons/react'
import { archive, dateLabel, link, number, parse } from './archive.mjs'
import Plate from './Plates.jsx'
import Player from './Player.jsx'
import './style.css'

const sourceRepo = 'https://github.com/HyunsikParker/carbon-copy-2026'
const icons = [Books, Waveform, Exam, Gauge, Table, FloppyDisk, Drop]

function Logo() {
  return <div className="identity flex items-center">
    <svg viewBox="0 0 46 38" className="mark" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth={2.3} strokeLinejoin="round">
        <path d="M14 4h27v23H14z" fill="currentColor"/>
        <path d="M5 11H33V34H5z" fill="var(--sheet)"/>
        <path d="M11 17h16M11 22h16M11 27h9"/>
      </g>
    </svg>
    <h1>Carbon Copy</h1>
    <span className="edition mono">2026</span>
  </div>
}

function TopBar({ open }) {
  return <header className="topbar flex items-center justify-between">
    <Logo/>
    <p className="subtitle">Seven pairs from Hyunsik Park’s code archive</p>
    <div className="flex items-center top-tools">
      <button className="soft flex items-center gap-2" onClick={()=>open('about')} aria-label="About this archive">
        <Info size={20}/><span>About</span>
      </button>
      <button className="print-key flex items-center gap-2" onClick={()=>open('print')}>
        <Printer size={20}/><span>Fold a zine</span>
      </button>
    </div>
  </header>
}

function Source({ page, children }) {
  return <a className="reference inline-flex items-center gap-1" href={page.source} target="_blank" rel="noreferrer">
    {children || 'Source note'}<ArrowUpRight size={15} aria-hidden="true"/>
  </a>
}

function FoldGuide() {
  return <>
    <p>One sheet makes eight pages. Print on one side, landscape, with no scaling. The top row belongs upside down.</p>
    <div className="download flex flex-wrap">
      <a href="./carbon-copy-a4.pdf" download><Printer size={19}/>A4 PDF</a>
      <a href="./carbon-copy-letter.pdf" download>US Letter PDF</a>
      <a href="./carbon-copy-reader.pdf" target="_blank" rel="noreferrer">Read on screen <ArrowUpRight size={16}/></a>
    </div>
    <svg viewBox="0 0 480 130" className="fold-guide" role="img" aria-label="Crease eight panels, slit the middle two, push ends together and wrap into a small book." fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round">
      <rect x={7} y={18} width={135} height={96}/>
      <path d="M40.75 18v96M74.5 18v96M108.25 18v96M7 66h135" strokeDasharray="4 3" strokeWidth={1.3}/>
      <path d="M40.75 66h67.5" strokeWidth={5}/>
      <path d="M183 46h35l35-24 35 24h35v60h-35l-35-33-35 33H183Z" strokeDasharray="5 3" />
      <path d="M183 46h35l35 24 35-24h35v60h-35l-35 20-35-20H183ZM218 46v60m35-36v56m35-80v60" />
      <path d="M183 28h32l-6 6m6-6-6-6M323 28h-32l6 6m-6-6 6-6" strokeWidth={2.6}/>
      <path d="M387 25l62-10 17 5v86l-62 11-17-6Z M387 25l17 6 62-11M404 31v86M391 26v86M398 28v86"/>
      <path d="M414 48l39-7m-39 14 39-7m-39 14 23-4" strokeWidth={3.5}/>
    </svg>
    <ol className="instructions">
      <li>Crease the sheet into four columns and two rows. Open it flat.</li>
      <li>Cut the solid line across the middle two panels. Leave the outside panels intact.</li>
      <li>Fold along the long center crease, print facing out. Push the ends together until the slit opens into a diamond.</li>
      <li>Flatten the diamond into a plus sign. Wrap the pages around it with Carbon Copy on the front.</li>
    </ol>
    <p className="small">Folding reference: <a href="https://www.sandiego.gov/sites/default/files/2024-05/2024_handout_how-to-make-a-zine.pdf" target="_blank" rel="noreferrer">San Diego Public Library</a>.</p>
  </>
}

function About() {
  return <>
    <p>A canceled hold, a silent beat and a tick that disappears on reload. These seven small decisions turned up in Hyunsik Park’s projects between September and December 2026.</p>
    <p>Switch between A and B. The question stays put while one detail changes. Pick another page in the index, or save a link to the copy you’re looking at.</p>
    <p>Each drawing uses a new example. The notes link to the original public files. Dates mark those snapshots in Korea, newest first.</p>
    <div className="about-list">
      {archive.map(page => <Source key={page.key} page={page}>
        <span className="mono">{dateLabel(page.date)}</span>{page.name}
      </Source>)}
    </div>
    <p className="small">OpenAI Codex selected the examples, wrote the text and code, drew the diagrams and tested the archive for Hyunsik Park. The switches use sample data in this tab.</p>
    <p className="small"><a href={sourceRepo} target="_blank" rel="noreferrer">Repository</a> · <a href="./notices.txt" target="_blank" rel="noreferrer">Software &amp; font credits</a></p>
  </>
}

function ArchiveNote({page}) {
  return <aside className="archive-note">
    <Source page={page}>From {page.name} <span className="mono">{page.revision.slice(0,7)}</span></Source>
    <p>{page.note}</p>
  </aside>
}

function Comparison({ page }) {
  return <>
    <p>{page.premise}</p>
    <div className="copies">
      {page.faces.map((face,side)=><article key={side}>
        <div className="mini"><Plate page={page} side={side} pulse={-1}/></div>
        <span className="mono">{side?'B':'A'} / {face.label}</span>
        <h3>{face.title}</h3>
        <p>{face.why}</p>
        <span className="sr-only"><Insight page={page} face={face}/></span>
      </article>)}
    </div>
    <a className="reference inline-flex items-center gap-1" href={'./carbon-copy-reader.pdf#page='+(page.index+2)} target="_blank" rel="noreferrer">
      Pocket edition · page {page.index+2}<ArrowUpRight size={16}/>
    </a>
  </>
}

function Modal({ name, close, page }) {
  const dialog = useRef(null)
  const print = name === 'print', compare = name === 'compare'
  useEffect(() => {
    const node = dialog.current
    node.showModal()
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = old; node.close() }
  }, [])
  return <dialog ref={dialog} className={compare?"comparison":""} aria-labelledby="dialog-label" onCancel={close}
    onClick={e=>{ if (e.target === dialog.current) close() }}>
    <div className="modal-inner">
      <div className="modal-heading flex justify-between items-center">
        <h2 id="dialog-label">{compare ? page.question : print ? 'Fold a pocket edition' : 'About Carbon Copy'}</h2>
        <button className="close" aria-label="Close" onClick={close}><X size={22}/></button>
      </div>
      {compare ? <Comparison page={page}/> : print ? <FoldGuide/> : <About/>}
    </div>
  </dialog>
}

function LinkButton({ index, side }) {
  const [mode, setMode] = useState('')
  const url = new URL(link(index, side), window.location.href).href
  const field = useRef(null)
  useEffect(() => {
    if (mode === 'select') field.current?.select()
    if (!mode || mode === 'select') return
    const timer = setTimeout(() => setMode(''), 2200)
    return () => clearTimeout(timer)
  }, [mode])
  async function copy() {
    try { await navigator.clipboard.writeText(url); setMode('copied') }
    catch { setMode('select') }
  }
  return <div className="link-box">
    <button type="button" className="share flex gap-2 items-center" onClick={copy} aria-label="Copy link to this view">
      {mode==='copied' ? <Check size={18} /> : <LinkSimple size={18} />}
      <span aria-live="polite">{mode==='copied' ? 'Copied' : 'Copy link'}</span>
    </button>
    {mode==='select' && <label className="manual">Select and copy this link
      <input ref={field} value={url} readOnly onFocus={e=>e.target.select()} />
    </label>}
  </div>
}

function Insight({ page, face }) {
  if (page.slug === 'beat') return <>Speeds in meters per second: {face.values.map(n=>n===null?'unknown':n).join(', ')}.</>
  if (page.slug === 'class') return face.rows.map((r,i)=>
    <span key={i}>{i ? 'Retakes' : 'First tests'}: East {r.east.join(' of ')}, West {r.west.join(' of ')}. </span>)
  if (page.slug === 'meter') return <>Energy by hour, in kilowatt-hours: {face.bins.join(', ')}.</>
  return null
}

function Switch({ page, side, switchTo, children }) {
  return <fieldset className="change">
    <legend className="sr-only">{page.control}</legend>
    <div className="legend-row flex items-center justify-between">
      <span aria-hidden="true">{page.control}</span>{children}
    </div>
    <div className="switch-row grid grid-cols-2">
      {page.faces.map((face,i) =>
        <label key={i} className={'setting flex items-center '+(side === i?'selected':'')}>
          <input className="sr-only" type="radio" name="copy" value={i} checked={side === i} onChange={()=>switchTo(i)}/>
          <span className="key mono">{i?'B':'A'}</span>{face.label}
        </label>
      )}
    </div>
  </fieldset>
}

function Index({ index, choose }) {
  return <nav aria-label="Project index" className="index">
    {archive.map((page,i) => {
      const Pic = icons[i]
      return <a key={page.slug} href={link(i, 0)} className="item" aria-current={index === i ? 'page':undefined}
        onClick={e=>choose(e,i)}>
        <span className="item-no mono">{number(i+1)}</span><Pic className="item-icon" size={24}/>
        <span className="item-name">{page.name}</span>
        <span className="day mono">{dateLabel(page.date)}</span>
      </a>
    })}
  </nav>
}

function Gallery() {
  const [{ index, side }, setView] = useState(() => parse(location.hash))
  const [modal, setModal] = useState('')
  const [pulse, setPulse] = useState(-1)
  const stage = useRef(null)
  const reduced = useReducedMotion()
  const page = archive[index], face = page.faces[side]
  const next = (index+1) % archive.length
  const prev = (index+archive.length-1) % archive.length

  useEffect(() => {
    const read = () => { setView(parse(location.hash)); setPulse(-1) }
    window.addEventListener('hashchange',read)
    window.addEventListener('popstate',read)
    return () => {
      window.removeEventListener('hashchange',read)
      window.removeEventListener('popstate',read)
    }
  }, [])
  useEffect(() => {
    document.title = `${page.name} · ${side?'B':'A'} / Carbon Copy, 2026`
  }, [page.name,side])

  function go(index, side) {
    const hash = link(index,side)
    if (location.hash !== hash) history.pushState(null, '', hash)
    setView({ index, side })
    setPulse(-1)
  }
  function choose(e, i) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    go(i,0)
    if (stage.current.getBoundingClientRect().top < -8) {
      stage.current.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' })
      stage.current.focus({ preventScroll: true })
    }
  }
  const transition = { type: 'spring', stiffness: 250, damping: 31, mass: .72 }

  return <>
    <div className="shell">
      <TopBar open={setModal}/>
      <main>
        <section className="spread" tabIndex={-1} ref={stage} aria-labelledby="question">
          <div className="picture">
            <m.div className="surface" key={page.slug} initial={reduced ? false : { opacity: .78, x: -6 }}
              animate={{opacity:1,x:0}} transition={transition}>
              <Plate page={page} side={side} pulse={pulse} caption={<ArchiveNote page={page}/>}/>
            </m.div>
          </div>
          <article className="paper flex flex-col">
            <div className="sheet-tools flex items-center justify-between">
              <span className="project flex gap-2 items-center"><span className="mono">{number(index+1)}</span>{page.name}</span>
              <LinkButton key={link(index,side)} index={index} side={side}/>
            </div>
            <h2 id="question">{page.question}</h2>
            <p className="premise">{page.premise}</p>
            <Switch page={page} side={side} switchTo={i=>go(index,i)}>
              {page.slug === 'beat' && !modal && <Player key={side} face={face} setPulse={setPulse}/>}
            </Switch>
            <div className="result">
              {/* Reserve space for the longer explanation without moving the controls. */}
              <div className="spacer" aria-hidden="true">
                <div className="ghost-title">{page.faces[1-side].title}</div><p>{page.faces[1-side].why}</p>
              </div>
              <div aria-live="polite" aria-atomic="true">
                <span className="sr-only">{page.name}. Copy {side ? 'B' : 'A'}. {face.label}. <Insight page={page} face={face}/></span>
                <m.div key={link(index, side)} initial={reduced?false:{opacity:.7,y:3}}
                  animate={{opacity:1,y:0}} transition={transition}>
                  <h3>{face.title}</h3>
                  <p>{face.why}</p>
                </m.div>
              </div>
            </div>
            <div className="page-tools flex justify-between items-center">
              <button className="peek inline-flex items-center gap-2" onClick={()=>setModal('compare')}>
                <BookOpen size={19}/>See both
              </button>
              <div className="page-controls flex items-center">
                <a className="back" href={link(prev,0)} onClick={e=>choose(e,prev)} aria-label={`Previous pair: ${archive[prev].name}`}>
                  <ArrowLeft size={20}/>
                </a>
                <a className="forward flex items-center gap-2" href={link(next,0)} onClick={e=>choose(e,next)}>
                  {next ? 'Next pair' : 'First pair'}<ArrowRight size={18}/>
                </a>
              </div>
            </div>
          </article>
          <ArchiveNote page={page}/>
        </section>
        <Index index={index} choose={choose}/>

      </main>
      <footer className="footer flex justify-between items-center">
        <span>Hyunsik Park · Sep to Dec 2026</span>
        <button onClick={()=>setModal('about')}>Made with OpenAI Codex</button>
      </footer>
    </div>
    {modal && <Modal name={modal} page={page} close={()=>setModal('')}/>}
  </>
}

createRoot(document.getElementById('root')).render(
  <StrictMode><LazyMotion features={domAnimation}><Gallery/></LazyMotion></StrictMode>
)
