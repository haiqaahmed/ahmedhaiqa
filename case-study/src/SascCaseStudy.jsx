import { useCallback, useEffect, useRef, useState } from 'react'
import './sascCaseStudy.css'
import { SascCompareSlider } from './SascCompareSlider'
import { SascProductDemo } from './SascProductDemo'
import { SascQuestionnaireCard } from './SascQuestionnaireCard'
import { SascSendDirectionsCard } from './SascSendDirectionsCard'

const SECTIONS = [
  { id: 'overview', number: '01', label: 'Overview' },
  { id: 'challenge', number: '02', label: 'Challenge' },
  { id: 'research', number: '03', label: 'Research' },
  { id: 'solution', number: '04', label: 'Solution' },
  { id: 'decisions', number: '05', label: 'Design Decisions' },
  { id: 'locate', number: '06', label: 'Locate' },
  { id: 'search', number: '07', label: 'Search' },
  { id: 'share', number: '08', label: 'Share' },
  { id: 'edge-cases', number: '09', label: 'Edge Cases' },
  { id: 'impact', number: '10', label: 'Impact' },
  { id: 'reflections', number: '11', label: 'Reflections' },
]

/**
 * Editable “What changed and why” content.
 * Swap image src / alt when final screenshots are ready.
 * Pagination pair uses placeholders until those assets are supplied.
 */
const ITERATIONS_CONTENT = {
  eyebrow: 'Design Decisions',
  title: 'Helping operators find their place and the right support.',
  intro:
    'The earlier prototype presented services as metadata cards in a long, scrolling list. It gave operators information to compare, but left them to work out which option best matched the caller’s needs. I refined the results to make that decision clearer and help operators keep track of their search.',
  comparisons: [
    {
      id: 'best-fit',
      heading: 'Making the best fit option clearer',
      mode: 'compare-slider',
      before: {
        label: 'Before',
        src: 'first-design.webp',
        alt: 'Earlier SASC Waterloo results with equal service metadata cards beside a map',
        description:
          'Service cards displayed metadata, but didn’t indicate which option was the strongest match. Operators had to read across the cards and compare services themselves.',
      },
      after: {
        label: 'After',
        src: 'best-option.webp',
        alt: 'Revised SASC Waterloo results with a best option badge on the top service card',
        description:
          'The revised design makes the best fit option easier to identify, helping operators decide which service to review first.',
      },
      why: {
        heading: 'Why I changed it',
        body: 'During a live call, operators are already listening, asking questions, and searching. Giving them a clearer starting point reduces the comparison work competing for their attention.',
      },
    },
    {
      id: 'pagination',
      heading: 'Giving operators a place to return to',
      before: {
        label: 'Before',
        src: '',
        alt: 'Placeholder for the earlier long scrolling results list without page numbers',
        placeholder: true,
        description:
          'Results appeared in one long list. Operators manually scrolled through services, with their position marked only by how far down the page they had moved.',
      },
      after: {
        label: 'After',
        src: '',
        alt: 'Placeholder for paginated results with a page number operators can record',
        placeholder: true,
        description:
          'Pagination divides results into smaller groups and gives operators a page number they can record and return to.',
      },
      why: {
        heading: 'Why I changed it',
        body: 'A numbered page provides a clearer reference for where an operator left off, making it easier to resume a search after reviewing a service or returning to the conversation.',
      },
    },
  ],
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function scrollToId(id) {
  const target = document.getElementById(id)
  if (!target) return
  target.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  })
}

function StudySidebar({ activeId, onBack, onSelect }) {
  const navRef = useRef(null)

  useEffect(() => {
    const nav = navRef.current
    if (!nav) return
    const current = nav.querySelector('[aria-current="true"]')
    if (!current) return
    const navBox = nav.getBoundingClientRect()
    const itemBox = current.getBoundingClientRect()
    if (itemBox.left >= navBox.left && itemBox.right <= navBox.right) return
    nav.scrollTo({
      left: nav.scrollLeft + itemBox.left - navBox.left - 8,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }, [activeId])

  return (
    <aside className="sasc-sidebar">
      <button type="button" className="sasc-back" onClick={onBack}>
        ← Back to Projects
      </button>
      <p className="sasc-sidebar-kicker">Case study</p>
      <p className="sasc-sidebar-title">SASC Waterloo</p>
      <nav ref={navRef} className="sasc-nav" aria-label="Case study sections">
        {SECTIONS.map((section) => (
          <button
            key={section.id}
            type="button"
            className={`sasc-nav-link${activeId === section.id ? ' is-active' : ''}`}
            aria-current={activeId === section.id ? 'true' : undefined}
            onClick={() => onSelect(section.id)}
          >
            <span className="sasc-nav-num">{section.number}</span>
            {section.label}
          </button>
        ))}
      </nav>
    </aside>
  )
}

function StudyMeta() {
  const columns = [
    { label: 'Role', values: ['Product Designer', 'UX Researcher'] },
    { label: 'Duration', values: ['Jan to Apr 2025'] },
    { label: 'Scope', values: ['UX Research', 'Product Design', 'Interaction Design'] },
    { label: 'Impact', values: ['45 to 60% faster recommendations', '35% less cognitive load'] },
  ]

  return (
    <div className="sasc-meta">
      {columns.map((column) => (
        <div key={column.label}>
          <p className="sasc-meta-label">{column.label}</p>
          {column.values.map((value) => (
            <p key={value} className="sasc-meta-value">
              {value}
            </p>
          ))}
        </div>
      ))}
    </div>
  )
}

function StudySection({ id, number, label, title, children, className = '' }) {
  return (
    <section
      id={id}
      className={`sasc-section${className ? ` ${className}` : ''}`}
      aria-labelledby={`${id}-title`}
    >
      <p className="sasc-section-label">
        {number ? `${number} / ${label}` : label}
      </p>
      <h2 id={`${id}-title`} className="sasc-section-title">
        {title}
      </h2>
      {children}
    </section>
  )
}

function ChallengeIconAsk() {
  return (
    <svg className="sasc-flow-icon" viewBox="0 0 64 48" aria-hidden="true">
      <rect x="4" y="8" width="30" height="22" rx="10" fill="#f2b3ba" stroke="#2b2b2b" strokeWidth="2" />
      <rect x="22" y="16" width="30" height="22" rx="10" fill="#f7f6f4" stroke="#2b2b2b" strokeWidth="2" />
      <circle cx="32" cy="27" r="1.6" fill="#2b2b2b" />
      <circle cx="38" cy="27" r="1.6" fill="#2b2b2b" />
      <circle cx="44" cy="27" r="1.6" fill="#2b2b2b" />
    </svg>
  )
}

function ChallengeIconExcel() {
  return (
    <svg className="sasc-flow-icon" viewBox="0 0 64 48" aria-hidden="true">
      <rect x="10" y="6" width="44" height="36" rx="4" fill="#f7f6f4" stroke="#2b2b2b" strokeWidth="2" />
      <rect x="10" y="6" width="44" height="10" rx="4" fill="#f2b3ba" stroke="#2b2b2b" strokeWidth="2" />
      <path d="M10 16h44M24 16v26M38 16v26M10 28h44" stroke="#2b2b2b" strokeWidth="1.6" />
    </svg>
  )
}

function ChallengeIconShare() {
  return (
    <svg className="sasc-flow-icon" viewBox="0 0 64 48" aria-hidden="true">
      <rect x="12" y="8" width="40" height="32" rx="5" fill="#f7f6f4" stroke="#2b2b2b" strokeWidth="2" />
      <circle cx="32" cy="20" r="6" fill="#f2b3ba" stroke="#2b2b2b" strokeWidth="1.8" />
      <path d="M20 34c2.5-5 8-7.5 12-7.5S41.5 29 44 34" fill="none" stroke="#2b2b2b" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function ChallengeArtHeadset() {
  return (
    <svg className="sasc-challenge-art" viewBox="0 0 220 180" aria-hidden="true">
      <path
        d="M58 88c0-28 20-50 46-50s46 22 46 50"
        fill="none"
        stroke="#2b2b2b"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <rect x="46" y="78" width="24" height="36" rx="10" fill="#f2b3ba" stroke="#2b2b2b" strokeWidth="2.4" />
      <rect x="138" y="78" width="24" height="36" rx="10" fill="#f2b3ba" stroke="#2b2b2b" strokeWidth="2.4" />
      <path d="M54 108c-8 4-12 14-8 24" fill="none" stroke="#2b2b2b" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="128" y="42" width="42" height="30" rx="12" fill="#f7f6f4" stroke="#2b2b2b" strokeWidth="2.2" />
      <rect x="150" y="58" width="40" height="28" rx="12" fill="#f2b3ba" stroke="#2b2b2b" strokeWidth="2.2" />
      <circle cx="162" cy="72" r="2.2" fill="#2b2b2b" />
      <circle cx="170" cy="72" r="2.2" fill="#2b2b2b" />
      <circle cx="178" cy="72" r="2.2" fill="#2b2b2b" />
    </svg>
  )
}

function ChallengeArtSpreadsheet() {
  return (
    <svg className="sasc-challenge-art" viewBox="0 0 220 180" aria-hidden="true">
      <rect x="36" y="28" width="148" height="118" rx="10" fill="#f7f6f4" stroke="#2b2b2b" strokeWidth="2.6" />
      <rect x="36" y="28" width="148" height="28" rx="10" fill="#f2b3ba" stroke="#2b2b2b" strokeWidth="2.6" />
      <path d="M36 56h148M36 80h148M36 104h148M36 128h148M85 56v90M134 56v90" stroke="#2b2b2b" strokeWidth="2" />
      <rect x="88" y="84" width="42" height="16" rx="3" fill="#f2b3ba" stroke="#2b2b2b" strokeWidth="1.6" />
      <path
        d="M142 118l18 28 6-10 12 4-18-30z"
        fill="#2b2b2b"
        stroke="#2b2b2b"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M148 112l8-8M160 108l10-4M146 126l-8 6" stroke="#f2b3ba" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function ChallengeArtMap() {
  return (
    <svg className="sasc-challenge-art" viewBox="0 0 220 180" aria-hidden="true">
      <path
        d="M42 48l48-12 44 16 44-14v96l-44 14-44-16-48 12z"
        fill="#f7f6f4"
        stroke="#2b2b2b"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M90 36v96M134 52v96" stroke="#2b2b2b" strokeWidth="2" />
      <path
        d="M58 118c18-22 34-34 52-28 16 5 28 2 40-10"
        fill="none"
        stroke="#2b2b2b"
        strokeWidth="2.2"
        strokeDasharray="4 6"
        strokeLinecap="round"
      />
      <path
        d="M148 74c0-10 8-18 18-18s18 8 18 18c0 14-18 30-18 30s-18-16-18-30z"
        fill="#f2b3ba"
        stroke="#2b2b2b"
        strokeWidth="2.2"
      />
      <circle cx="166" cy="74" r="5" fill="#f7f6f4" stroke="#2b2b2b" strokeWidth="1.8" />
      <rect x="48" y="128" width="44" height="24" rx="8" fill="#f7f6f4" stroke="#2b2b2b" strokeWidth="2.2" />
      <rect x="54" y="134" width="12" height="10" rx="2" fill="#f2b3ba" stroke="#2b2b2b" strokeWidth="1.4" />
      <rect x="74" y="134" width="12" height="10" rx="2" fill="#f2b3ba" stroke="#2b2b2b" strokeWidth="1.4" />
      <circle cx="56" cy="154" r="5" fill="#2b2b2b" />
      <circle cx="84" cy="154" r="5" fill="#2b2b2b" />
    </svg>
  )
}

function ChallengeFlowArrow() {
  return (
    <span className="sasc-flow-arrow" aria-hidden="true">
      <svg viewBox="0 0 28 16" width="28" height="16">
        <path d="M1 8h22M17 2l8 6-8 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

function StudyFigure({ src, alt, caption, className = '' }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    if (prefersReducedMotion()) {
      setShown(true)
      return undefined
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setShown(true)
        observer.disconnect()
      },
      { threshold: 0.18 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <figure ref={ref} className={`sasc-figure${shown ? ' is-in' : ''} ${className}`.trim()}>
      <img src={src} alt={alt} loading="lazy" decoding="async" />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  )
}

function ShotLightbox({ shot, onClose }) {
  const dialogRef = useRef(null)
  const closeRef = useRef(null)

  useEffect(() => {
    if (!shot) return undefined
    const previous = document.activeElement
    const dialog = dialogRef.current
    dialog?.showModal?.()
    closeRef.current?.focus()

    return () => {
      if (dialog?.open) dialog.close()
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [shot])

  if (!shot) return null

  return (
    <dialog
      ref={dialogRef}
      className="sasc-lightbox"
      aria-label={shot.alt}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose()
      }}
    >
      <div className="sasc-lightbox-panel">
        <button
          ref={closeRef}
          type="button"
          className="sasc-lightbox-close"
          onClick={onClose}
        >
          Close
        </button>
        {shot.placeholder || !shot.src ? (
          <div className="sasc-shot-placeholder sasc-shot-placeholder--lightbox" role="img" aria-label={shot.alt}>
            <span className="sasc-shot-placeholder-kicker">{shot.label} screenshot</span>
            <span className="sasc-shot-placeholder-title">Image coming soon</span>
            <span className="sasc-shot-placeholder-note">{shot.alt}</span>
          </div>
        ) : (
          <img src={shot.src} alt={shot.alt} />
        )}
      </div>
    </dialog>
  )
}

function IterationShot({ shot, onOpen }) {
  return (
    <figure className="sasc-iteration-shot">
      <p className={`sasc-iteration-shot-label sasc-iteration-shot-label--${shot.label.toLowerCase()}`}>
        {shot.label}
      </p>
      <button
        type="button"
        className="sasc-iteration-shot-frame"
        onClick={() => onOpen(shot)}
        aria-label={`Enlarge ${shot.label.toLowerCase()} screenshot: ${shot.alt}`}
      >
        {shot.placeholder || !shot.src ? (
          <div className="sasc-shot-placeholder" role="img" aria-hidden="true">
            <span className="sasc-shot-placeholder-kicker">{shot.label}</span>
            <span className="sasc-shot-placeholder-title">Screenshot placeholder</span>
            <span className="sasc-shot-placeholder-note">{shot.alt}</span>
          </div>
        ) : (
          <img src={shot.src} alt="" loading="lazy" decoding="async" />
        )}
      </button>
      <figcaption className="sasc-iteration-shot-copy">{shot.description}</figcaption>
    </figure>
  )
}

function IterationsSection() {
  const [lightbox, setLightbox] = useState(null)
  const closeLightbox = useCallback(() => setLightbox(null), [])
  const content = ITERATIONS_CONTENT

  return (
    <StudySection
      id="decisions"
      number="05"
      label={content.eyebrow}
      title={content.title}
      className="sasc-section--decisions"
    >
      <div className="sasc-prose sasc-prose--decisions">
        <p>{content.intro}</p>
      </div>

      <div className="sasc-iterations">
        {content.comparisons.map((comparison) => (
          <article key={comparison.id} className="sasc-iteration-block">
            <h3 className="sasc-subhead sasc-iteration-heading">{comparison.heading}</h3>
            {comparison.mode === 'compare-slider' ? (
              <div className="sasc-compare-block">
                <SascCompareSlider
                  beforeSrc={comparison.before.src}
                  afterSrc={comparison.after.src}
                  beforeAlt={comparison.before.alt}
                  afterAlt={comparison.after.alt}
                  beforeLabel={comparison.before.label}
                  afterLabel={comparison.after.label}
                />
                <div className="sasc-compare-copy">
                  <div>
                    <p className="sasc-iteration-shot-label sasc-iteration-shot-label--before">
                      {comparison.before.label}
                    </p>
                    <p className="sasc-iteration-shot-copy">{comparison.before.description}</p>
                  </div>
                  <div>
                    <p className="sasc-iteration-shot-label sasc-iteration-shot-label--after">
                      {comparison.after.label}
                    </p>
                    <p className="sasc-iteration-shot-copy">{comparison.after.description}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="sasc-iteration-pair">
                <IterationShot shot={comparison.before} onOpen={setLightbox} />
                <IterationShot shot={comparison.after} onOpen={setLightbox} />
              </div>
            )}
            <div className="sasc-iteration-why">
              <h4>{comparison.why.heading}</h4>
              <p>{comparison.why.body}</p>
            </div>
          </article>
        ))}
      </div>

      <ShotLightbox shot={lightbox} onClose={closeLightbox} />
    </StudySection>
  )
}

function easeOutCubic(t) {
  return 1 - (1 - t) ** 3
}

function metricStartValue(value) {
  const rangeMatch = value.match(/^(\d+)\s+to\s+(\d+)(%?)$/i)
  if (rangeMatch) return `1 to 1${rangeMatch[3]}`
  const singleMatch = value.match(/^(~?)(\d+)(%?)$/)
  if (singleMatch) return `${singleMatch[1]}1${singleMatch[3]}`
  return value
}

function AnimatedMetricValue({ value }) {
  const ref = useRef(null)
  const [display, setDisplay] = useState(() =>
    prefersReducedMotion() ? value : metricStartValue(value),
  )
  const startedRef = useRef(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined

    const rangeMatch = value.match(/^(\d+)\s+to\s+(\d+)(%?)$/i)
    const singleMatch = value.match(/^(~?)(\d+)(%?)$/)

    if (prefersReducedMotion() || (!rangeMatch && !singleMatch)) {
      setDisplay(value)
      return undefined
    }

    setDisplay(metricStartValue(value))
    let frame = 0

    const animate = () => {
      const start = performance.now()
      const duration = 2200
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration)
        const eased = easeOutCubic(progress)

        if (rangeMatch) {
          const from = Math.round(1 + (Number(rangeMatch[1]) - 1) * eased)
          const to = Math.round(1 + (Number(rangeMatch[2]) - 1) * eased)
          setDisplay(`${from} to ${to}${rangeMatch[3]}`)
        } else if (singleMatch) {
          const target = Number(singleMatch[2])
          const current = Math.round(1 + (target - 1) * eased)
          setDisplay(`${singleMatch[1]}${current}${singleMatch[3]}`)
        }

        if (progress < 1) frame = requestAnimationFrame(tick)
        else setDisplay(value)
      }
      frame = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || startedRef.current) return
        startedRef.current = true
        observer.disconnect()
        animate()
      },
      { threshold: 0.45 },
    )
    observer.observe(node)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value])

  return (
    <p ref={ref} className="sasc-metric-value" aria-label={value}>
      {display}
    </p>
  )
}

function SolutionSection() {
  const [open, setOpen] = useState(false)
  const panelId = 'sasc-solution-btd-panel'

  return (
    <StudySection
      id="solution"
      number="04"
      label="Solution"
      title="I first tried improving what already existed."
      className="sasc-section--solution"
    >
      <p className="sasc-solution-lede">
        Enhanced search, filters, and clearer service cards made the directory easier to scan so
        operators could find options faster. The harder part was still deciding which service to
        offer during the call.
      </p>

      <div className={`sasc-solution-stage${open ? ' is-open' : ''}`}>
        <div className="sasc-solution-visual">
          <StudyFigure
            className="sasc-solution-hero"
            src="first-design.webp"
            alt="Early SASC Waterloo map interface with equal resource cards and search filters"
          />
        </div>

        <aside className="sasc-btd">
          <button
            type="button"
            className="sasc-btd-toggle"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sasc-btd-info" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <path
                  d="M12 10.5v6M12 7.8v.2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="sasc-btd-label">Behind the design</span>
            <span className="sasc-btd-plus" aria-hidden="true">
              {open ? '−' : '+'}
            </span>
          </button>

          <div
            id={panelId}
            className="sasc-btd-panel"
            role="region"
            aria-label="Behind the design notes"
            hidden={!open}
          >
            <div className="sasc-btd-note">
              <p className="sasc-btd-kicker">What I learned</p>
              <p>
                Better search and clearer cards helped operators find services faster, but neither
                took the decision off their plate. Clarity improved. Confidence still depended on
                them.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </StudySection>
  )
}

function SearchSection() {
  const [open, setOpen] = useState(false)
  const panelId = 'sasc-search-btd-panel'
  const points = [
    'Questions already part of the live call.',
    'Answers filter and rank services in real time.',
    'Best option is marked so operators know where to start.',
  ]

  return (
    <StudySection
      id="search"
      number="07"
      label="Search"
      title="A short set of questions ranks the list in real time."
      className="sasc-section--feature"
    >
      <p className="sasc-solution-lede">
        Operators answer a few questions already part of the call: whether the person is safe right
        now, whether they need medical attention, whether they are open to reporting, and whether
        they need a place to stay. The list filters and ranks from those answers.
      </p>

      <div className={`sasc-feature-stage${open ? ' is-open' : ''}`}>
        <div className="sasc-feature-visual sasc-feature-visual--questionnaire">
          <SascQuestionnaireCard />
        </div>

        <div className="sasc-feature-side">
          <ul className="sasc-feature-points">
            {points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>

          <aside className="sasc-btd">
            <button
              type="button"
              className="sasc-btd-toggle"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((value) => !value)}
            >
              <span className="sasc-btd-info" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <path
                    d="M12 10.5v6M12 7.8v.2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="sasc-btd-label">Behind the design</span>
              <span className="sasc-btd-plus" aria-hidden="true">
                {open ? '−' : '+'}
              </span>
            </button>

            <div
              id={panelId}
              className="sasc-btd-panel"
              role="region"
              aria-label="Behind the design notes"
              hidden={!open}
            >
              <div className="sasc-btd-note">
                <p className="sasc-btd-kicker">Why this card</p>
                <p>
                  The questions mirror what operators already ask. Keeping answers to Yes, No, and
                  Not Sure makes ranking fast enough to use while staying present on the call.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </StudySection>
  )
}

function ShareSection() {
  const [open, setOpen] = useState(false)
  const panelId = 'sasc-share-btd-panel'
  const points = [
    'Message is prefilled with name, address, hours, and distance.',
    'Operators only enter the caller’s phone number.',
    'Directions go out without composing details mid call.',
  ]

  return (
    <StudySection
      id="share"
      number="08"
      label="Share"
      title="Once a service is chosen, the details go out already written."
      className="sasc-section--feature"
    >
      <p className="sasc-solution-lede">
        Operators can send prefilled directions and key details directly to the caller, instead of
        composing the message by hand while still on the phone.
      </p>

      <div className={`sasc-feature-stage${open ? ' is-open' : ''}`}>
        <div className="sasc-feature-visual sasc-feature-visual--send">
          <SascSendDirectionsCard />
        </div>

        <div className="sasc-feature-side">
          <ul className="sasc-feature-points">
            {points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>

          <aside className="sasc-btd">
            <button
              type="button"
              className="sasc-btd-toggle"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((value) => !value)}
            >
              <span className="sasc-btd-info" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <path
                    d="M12 10.5v6M12 7.8v.2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="sasc-btd-label">Behind the design</span>
              <span className="sasc-btd-plus" aria-hidden="true">
                {open ? '−' : '+'}
              </span>
            </button>

            <div
              id={panelId}
              className="sasc-btd-panel"
              role="region"
              aria-label="Behind the design notes"
              hidden={!open}
            >
              <div className="sasc-btd-note">
                <p className="sasc-btd-kicker">Why this modal</p>
                <p>
                  Once a service is chosen, the remaining work is communication. Packaging the
                  details into one sendable message keeps the operator with the caller instead of
                  rewriting the same information by hand.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </StudySection>
  )
}

function EdgeCasesSection() {
  const [open, setOpen] = useState(false)
  const panelId = 'sasc-edge-btd-panel'
  const cases = [
    {
      id: 'retention',
      label: 'Edge case 01',
      title: 'Should the system remember a survivor’s situation?',
      instinct:
        'At first we wanted to keep details from each call so the next search could get smarter over time.',
      pivot:
        'We stepped back once the privacy cost was clear. Holding vulnerable information after the call ended created risk that outweighed any future ranking gain. The product should help in the moment, then leave as little lasting record as possible.',
    },
    {
      id: 'cover-name',
      label: 'Edge case 02',
      title: 'What name should appear when directions are sent?',
      instinct:
        'Sending under “SASC Waterloo” felt honest and easy to trust.',
      pivot:
        'A labelled message in someone’s phone history could expose why they were contacted. We chose a cover name so support could travel without carrying the centre’s identity in the notification itself.',
    },
  ]

  return (
    <StudySection
      id="edge-cases"
      number="09"
      label="Edge Cases"
      title="What should the system remember, and under whose name should it speak?"
      className="sasc-section--feature"
    >
      <p className="sasc-solution-lede">
        Some of the hardest decisions were not about screens. They were about privacy, exposure, and
        what “helpful” still means when the person on the other end is vulnerable.
      </p>

      <div className={`sasc-feature-stage${open ? ' is-open' : ''}`}>
        <div className="sasc-feature-visual sasc-feature-visual--edge">
          <div className="sasc-edge-stack" aria-label="Edge case decisions">
            {cases.map((item) => (
              <article key={item.id} className="sasc-edge-card">
                <p className="sasc-edge-label">{item.label}</p>
                <h3>{item.title}</h3>
                <div className="sasc-edge-split">
                  <div>
                    <p className="sasc-edge-kicker">First instinct</p>
                    <p>{item.instinct}</p>
                  </div>
                  <div>
                    <p className="sasc-edge-kicker">What we decided</p>
                    <p>{item.pivot}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="sasc-feature-side">
          <ul className="sasc-feature-points">
            <li>Do not store survivor situation data after the call.</li>
            <li>Optimise for the present conversation, not a lasting profile.</li>
            <li>Send shared details under a cover name, not SASC Waterloo.</li>
          </ul>

          <aside className="sasc-btd">
            <button
              type="button"
              className="sasc-btd-toggle"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((value) => !value)}
            >
              <span className="sasc-btd-info" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <path
                    d="M12 10.5v6M12 7.8v.2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="sasc-btd-label">Behind the design</span>
              <span className="sasc-btd-plus" aria-hidden="true">
                {open ? '−' : '+'}
              </span>
            </button>

            <div
              id={panelId}
              className="sasc-btd-panel"
              role="region"
              aria-label="Behind the design notes"
              hidden={!open}
            >
              <div className="sasc-btd-note">
                <p className="sasc-btd-kicker">Why these mattered</p>
                <p>
                  Both ideas started as ways to make the product more useful. Both became edge cases
                  when usefulness conflicted with safety. The safer system is the one that supports
                  the call without keeping a trail of someone’s crisis, and without naming the
                  centre in a message a third party might see.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </StudySection>
  )
}

function StudyMetrics() {
  const metrics = [
    {
      value: '45 to 60%',
      label: 'Reduction in time to recommendation, from several minutes to under one.',
    },
    {
      value: '35%',
      label: 'Drop in operator cognitive load, with less hesitation during calls.',
    },
    {
      value: '~50%',
      label: 'Less time spent composing what to tell a survivor once a decision was made.',
    },
  ]

  return (
    <div className="sasc-metrics" aria-label="Impact metrics">
      {metrics.map((metric) => (
        <div key={metric.value}>
          <AnimatedMetricValue value={metric.value} />
          <p className="sasc-metric-label">{metric.label}</p>
        </div>
      ))}
    </div>
  )
}

export function SascCaseStudy({ onBack }) {
  const [activeId, setActiveId] = useState(SECTIONS[0].id)

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'SASC Waterloo · Haiqa Ahmed'
    window.scrollTo(0, 0)
    return () => {
      document.title = previousTitle
    }
  }, [])

  useEffect(() => {
    const update = () => {
      const line = window.innerHeight * 0.32
      let current = SECTIONS[0].id
      for (const section of SECTIONS) {
        const node = document.getElementById(section.id)
        if (node && node.getBoundingClientRect().top <= line) current = section.id
      }
      setActiveId(current)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <div className="sasc-study">
      <StudySidebar
        activeId={activeId}
        onBack={onBack}
        onSelect={(id) => {
          setActiveId(id)
          scrollToId(id)
        }}
      />
      <main className="sasc-main">
        <SascProductDemo />
        <header id="overview" className="sasc-hero">
          <p className="sasc-eyebrow">SASC Waterloo Region · Resource navigation platform</p>
          <h1 className="sasc-hero-title">
            <span className="sasc-hero-title-line">Helping Helpline Operators</span>{' '}
            <span className="sasc-hero-title-line">Find the Right Support, Faster.</span>
          </h1>
          <div className="sasc-concept">
            <p className="sasc-concept-label">Core concept</p>
            <p>
              A resource navigation platform that helps sexual assault support line operators
              locate, filter, and share relevant services across Kitchener, Waterloo, and Cambridge
              during live calls.
            </p>
          </div>
          <StudyMeta />
          <button type="button" className="sasc-jump" onClick={() => scrollToId('challenge')}>
            ↓
          </button>
        </header>

        <StudySection
          id="challenge"
          number="02"
          label="Challenge"
          className="sasc-section--challenge"
          title="Finding the right support took time that operators didn’t have."
        >
          <div className="sasc-prose sasc-prose--challenge">
            <p>
              During live calls, operators had to listen to callers while manually searching an Excel
              spreadsheet for nearby support services. Finding a service the caller could actually
              reach took time and pulled attention away from the conversation.
            </p>
          </div>

          <div className="sasc-flow" aria-label="How operators found support before">
            <p className="sasc-flow-title">How operators found support before</p>
            <ol className="sasc-flow-steps">
              <li className="sasc-flow-step">
                <ChallengeIconAsk />
                <span>Ask about support needs, location, and transportation</span>
              </li>
              <li className="sasc-flow-arrow-item" aria-hidden="true">
                <ChallengeFlowArrow />
              </li>
              <li className="sasc-flow-step">
                <ChallengeIconExcel />
                <span>Search Excel and compare nearby services</span>
              </li>
              <li className="sasc-flow-arrow-item" aria-hidden="true">
                <ChallengeFlowArrow />
              </li>
              <li className="sasc-flow-step">
                <ChallengeIconShare />
                <span>Share the service details over the phone</span>
              </li>
            </ol>
          </div>

          <div className="sasc-challenge-grid">
            <article className="sasc-challenge-card">
              <div className="sasc-challenge-panel">
                <ChallengeArtHeadset />
              </div>
              <h3 className="sasc-challenge-heading">Understanding what the caller needed</h3>
              <p>
                Before searching, operators asked what kind of support the caller needed, where they
                were located, and whether they had access to transportation. Those answers shaped
                which services were worth looking up.
              </p>
            </article>
            <article className="sasc-challenge-card">
              <div className="sasc-challenge-panel">
                <ChallengeArtSpreadsheet />
              </div>
              <h3 className="sasc-challenge-heading">Searching a spreadsheet mid call</h3>
              <p>
                Operators manually searched Excel for relevant services while listening to the caller.
                Each extra step in the search pulled their attention away from the conversation.
              </p>
            </article>
            <article className="sasc-challenge-card">
              <div className="sasc-challenge-panel">
                <ChallengeArtMap />
              </div>
              <h3 className="sasc-challenge-heading">Finding a service the caller could reach</h3>
              <p>
                Operators compared nearby services against the caller’s location and transportation
                options. Once they found a suitable service, they shared the details over the phone.
              </p>
            </article>
          </div>
        </StudySection>

        <StudySection
          id="problem"
          label="Problem"
          title="The map made resources visible. It didn’t make the next step obvious."
        >
          <div className="sasc-prose">
            <p>It usually starts the same way.</p>
            <p>
              A call comes in. Someone is scared, unsure, sometimes not even sure what they need
              yet. On the other end, an operator is listening carefully while opening a tool that’s
              supposed to help them respond.
            </p>
            <p>
              It’s a map. A geospatial interface layered over what was once a static Excel
              database: support centres, hospitals, police services, and emergency response.
              Everything is technically there. And yet, in that moment, it doesn’t feel like
              enough.
            </p>
            <p>
              Operators weren’t struggling to find resources. They were struggling to choose them.
              During a live call they had to interpret, scan, decide, and communicate all at once.
              That split in attention caused delays of up to 15 minutes.
            </p>
          </div>
          <div className="sasc-compare">
            <article>
              <h3>The old way</h3>
              <p>
                A spreadsheet, then a map. Resources sat side by side with no ranking. Operators
                leaned on memory and experience, and recommendations varied from call to call.
              </p>
            </article>
            <article>
              <h3>What the work asked for</h3>
              <p>
                A way to support the decision itself: fewer equal options, a clearer next step, and
                less time spent assembling what to say while the caller is still on the line.
              </p>
            </article>
          </div>
          <StudyFigure
            src="earlier-map.webp"
            alt="Earlier Sexual Assault Centre Map covering the Kitchener Waterloo region and Cambridge"
            caption="The earlier regional map. Services were plotted, but nothing helped an operator decide which one to offer."
          />
        </StudySection>

        <StudySection
          id="research"
          number="03"
          label="Research"
          title="Operators weren’t asking where resources were. They were asking what to do next."
        >
          <div className="sasc-prose">
            <p>
              When someone calls a support line, it’s rarely a calm moment. Operators are navigating
              urgency, emotion, and incomplete information all at once.
            </p>
            <p>
              At first glance, the problem looked like a navigation issue. The deeper question was
              where the system actually fails under pressure.
            </p>
          </div>
          <ul className="sasc-research-methods">
            <li>Qualitative interviews with 20 call operators across shifts and locations</li>
            <li>Card sorting sessions to evaluate how resources were mentally grouped</li>
            <li>Conversations with survivors to map end to end support journeys</li>
          </ul>
          <div className="sasc-split">
            <article>
              <h3>The question underneath</h3>
              <p>Operators weren’t asking, “Where are resources?”</p>
              <p>They were asking, “What do I do next?”</p>
            </article>
            <article>
              <h3>The same friction, across situations</h3>
              <ul>
                <li>Too many options presented equally</li>
                <li>No clear prioritization</li>
                <li>Heavy reliance on operator memory and experience</li>
                <li>Inconsistent recommendations across users</li>
              </ul>
            </article>
          </div>
          <p className="sasc-note">
            This validated that the core issue wasn’t the map. It was the lack of structured
            decision support.
          </p>
        </StudySection>

        <SolutionSection />

        <IterationsSection />

        <StudySection
          id="locate"
          number="06"
          label="Locate"
          title="Start from an address, then see what is actually nearby."
        >
          <div className="sasc-prose">
            <p>
              Operators can search an address and watch the map settle on the caller’s area across
              Kitchener, Waterloo, and Cambridge. Nearby support stays tied to that place instead of
              a region wide list.
            </p>
          </div>
          <StudyFigure
            src="address-search.webp"
            alt="SACS Waterloo interface with address search and a map of Waterloo and Kitchener"
            caption="Address search places the call on the regional map before any recommendation is made."
          />
        </StudySection>

        <SearchSection />

        <ShareSection />

        <EdgeCasesSection />

        <StudySection
          id="impact"
          number="10"
          label="Impact"
          title="The work moved operators from searching to confirming."
        >
          <div className="sasc-prose">
            <p>
              The redesigned system improved both speed and confidence in crisis response scenarios.
            </p>
          </div>
          <StudyMetrics />
          <div className="sasc-shift">
            <p>Most importantly, the experience shifted from:</p>
            <p className="sasc-shift-path">searching and deciding → confirming and guiding</p>
            <p>
              Operators could stay present in the conversation rather than splitting their attention
              across tools.
            </p>
          </div>
        </StudySection>

        <StudySection
          id="reflections"
          number="11"
          label="Reflections"
          title="What this project taught me."
          className="sasc-section--reflections"
        >
          <p className="sasc-reflections-lede">
            Working with survivors and operators at SASC Waterloo taught me how much responsibility
            comes with designing for a moment when someone needs support. These are a few things I
            will carry into the next one.
          </p>
          <ul className="sasc-reflections-list">
            <li>
              Survivors and operators both shaped the work. One showed what it feels like to seek
              help. The other showed how hard it is to listen carefully and find the right resource
              during a live call.
            </li>
            <li>
              In high-stakes situations, small decisions matter. How results are presented, what
              information is prioritised, and whether an operator can return to their place can all
              affect the support they provide.
            </li>
            <li>
              I learned to question my assumptions, listen with care, and make design decisions
              grounded in the people who would depend on them.
            </li>
          </ul>
        </StudySection>
      </main>
    </div>
  )
}
