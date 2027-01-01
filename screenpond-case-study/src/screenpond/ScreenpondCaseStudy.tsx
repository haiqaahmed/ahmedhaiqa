'use client'

import { useId, useRef, type CSSProperties } from 'react'
import { useSectionSpy } from './lib/useSectionSpy'
import { Boards } from './sections/Boards'
import { Components } from './sections/Components'
import { Flows } from './sections/Flows'
import { Overview, Problem, Solution } from './sections/Intro'
import { Learned } from './sections/Learned'
import { Library } from './sections/Library'
import { Muse } from './sections/Muse'
import { Next } from './sections/Next'
import { Search } from './sections/Search'
import { Whimsy } from './sections/Whimsy'
import { Frog, ViewLargerProvider, jumpTo } from './shared'
import './layout.css'
import './ScreenPond.css'

const NAV: { id: string; label: string; sub?: boolean }[] = [
  { id: 'top', label: 'Overview' },
  { id: 'problem', label: 'The problem' },
  { id: 'solution', label: 'The solution' },
  { id: 'search', label: 'Search', sub: true },
  { id: 'play', label: 'Components', sub: true },
  { id: 'flows', label: 'Flows', sub: true },
  { id: 'boards', label: 'Boards', sub: true },
  { id: 'building', label: 'Muse, our own tool' },
  { id: 'making', label: 'Creating a reference', sub: true },
  { id: 'versions', label: 'How the tool evolved', sub: true },
  { id: 'library', label: 'Protecting the library' },
  { id: 'whimsy', label: 'Whimsy' },
  { id: 'now', label: 'What I learned' },
  { id: 'next', label: 'What’s next' },
]

const SPY_OPTIONS = { on: 'pond-on', parent: 'pond-in', arrive: 'pond-hop', settle: 'pond-blink', markerHeight: 19, subIndent: 17 }

/** Worn by the frog while you read Protecting the library. Drawn in the frog's own 40 x 30 space. */
function KnightHelmet() {
  return (
    <svg className="pond-helmet" viewBox="0 0 40 30" aria-hidden="true">
      <path d="M20 -4C19 -12 27 -16 35 -12C30 -11.5 26 -9 24 -3.5Z" fill="#e0457b" stroke="#9e2a52" strokeWidth=".8" />
      <path d="M4.5 18V6C4.5 -6 35.5 -6 35.5 6V18Q20 21 4.5 18Z" fill="#a9b3bc" stroke="#3d464e" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M9 3C10.5 -1.5 14.5 -3.2 18 -3.4" fill="none" stroke="#eef2f5" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M20 -4.6V19.4" stroke="#3d464e" strokeWidth="1.1" />
      <rect x="7.5" y="8.2" width="25" height="4.4" rx="2.2" fill="#1d2226" />
      <circle cx="12.5" cy="10.4" r="1.1" fill="#f7fbf2" />
      <circle cx="27.5" cy="10.4" r="1.1" fill="#f7fbf2" />
      <g fill="#3d464e">
        <circle cx="10" cy="15.6" r=".75" />
        <circle cx="13" cy="15.8" r=".75" />
        <circle cx="27" cy="15.8" r=".75" />
        <circle cx="30" cy="15.6" r=".75" />
      </g>
    </svg>
  )
}

/** Worn by the frog while you read Whimsy. Drawn in the frog's own 40 x 30 space, sitting above the eyes. */
function WizardHat() {
  return (
    <svg className="pond-helmet pond-wizard" viewBox="0 0 40 30" aria-hidden="true">
      <path d="M9.5 3.2C13 -6 17 -14 27.5 -21C26 -16 26.5 -9 30.5 3.2Z" fill="#6c4fc4" stroke="#3b2a78" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M13.5 -4C16 -10 19.5 -14.5 24 -17.5" fill="none" stroke="#9d86e6" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M10.6 0.4Q20 2.6 29.6 0.4L30.4 3.1Q20 5.4 9.6 3.1Z" fill="#f3cc4b" stroke="#a87d12" strokeWidth=".7" />
      <ellipse cx="20" cy="4" rx="16" ry="3.1" fill="#7a5bd6" stroke="#3b2a78" strokeWidth="1.1" />
      <path d="M22.5 -9.5l.7 1.6 1.7.2-1.3 1.1.4 1.7-1.5-.9-1.5.9.4-1.7-1.3-1.1 1.7-.2z" fill="#f3cc4b" />
      <circle cx="17" cy="-3.5" r="1" fill="#fff6d6" />
      <circle cx="26" cy="-2" r=".7" fill="#fff6d6" />
      <circle cx="27.5" cy="-21" r="1.6" fill="#f3cc4b" stroke="#a87d12" strokeWidth=".6" />
    </svg>
  )
}

/** Section menu. A frog hops to the part of the page you're reading. */
function SideNav() {
  const navRef = useRef<HTMLElement>(null)
  const frogRef = useRef<HTMLSpanElement>(null)

  useSectionSpy(navRef, frogRef, NAV, SPY_OPTIONS)

  return (
    <nav className="pond-side" aria-label="Case study sections" ref={navRef}>
      <span className="pond-frog pond-wink" ref={frogRef} aria-hidden="true">
        <Frog />
        <KnightHelmet />
        <WizardHat />
      </span>
      {NAV.map((item) => (
        <a key={item.id} href={`#${item.id}`} className={item.sub ? 'pond-sub' : undefined} onClick={jumpTo}>
          {item.label}
        </a>
      ))}
    </nav>
  )
}

/**
 * The whole Screenpond case study. Render it on its own page, for example
 * <ScreenpondCaseStudy /> at /work/screenpond. Media files are read from
 * media/ in your public folder (see README.md).
 */
function ScreenpondCaseStudy() {
  const titleId = useId()

  return (
    <div className="case-study-page pond-cs" style={{ '--case-accent': '#76d94c' } as CSSProperties}>
      <ViewLargerProvider>
        <div className="case-study-hero-layout">
          <aside className="case-study-rail" aria-label="Case study navigation">
            <div className="case-study-rail__sticky">
              <a className="pond-back" href="../../index.html">← Back to Projects</a>
              <SideNav />
            </div>
          </aside>
          <main className="case-study-main pond-main">
            <Overview titleId={titleId} />
            <Problem />
            <Solution />
            <Search />
            <Components />
            <Flows />
            <Boards />
            <Muse />
            <Library />
            <Whimsy />
            <Learned />
            <Next />
          </main>
        </div>
      </ViewLargerProvider>
    </div>
  )
}

export default ScreenpondCaseStudy
