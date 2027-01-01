import { Panel, Slider, type Slide } from '../shared'
import { SearchWindow } from './SearchWindow'

const SEARCH_WINDOW: Slide[] = [
  {
    t: 'V1: One search, split into four sections',
    d: 'Typing a problem gave you one search broken into four sections: what we thought you meant, a top suggestion, related problems, and common approaches. In testing, four sections were too much to take in at once, and people asked for a simpler, less intimidating search.',
    slot: 'search-v1',
  },
  {
    t: 'V2: Pick a category before you search',
    d: 'To make results more specific, a menu beside the search box asked you to choose what you were looking for first: problems, components, flows or icons. Results got narrower, but search felt restrictive. Having to pick a category up front was intimidating and got in the way of exploring, especially when you didn’t know yet what you needed.',
    slot: 'search-v2',
  },
  {
    t: 'Now: One search, grouped into tabs',
    d: 'One box takes a specific ask or a vague one. Results update as you type, and tabs for approaches, components, flows and companies show how many matches each has, so you can see where to look before opening anything.',
    slot: 'search-open',
  },
]

/** The three checks behind every search, each with a small looping icon. */
const CHECKS = [
  {
    key: 'label',
    t: 'Labels your search',
    d: (
      <>
        A{' '}
        <a
          className="pond-peek"
          href="https://github.com/urchade/GLiNER"
          target="_blank"
          rel="noreferrer"
        >
          GLiNER
          <span className="pond-peek__card" aria-hidden="true">
            <img src="media/gliner-github.jpg" alt="" loading="lazy" decoding="async" />
            <span className="pond-peek__note">Open-source model for picking out labels in text, on GitHub</span>
          </span>
        </a>{' '}
        model we trained on our own example searches picks out what you’re asking for, like handling long lists.
      </>
    ),
    icon: (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <rect x="6" y="14" width="36" height="20" rx="10" className="pond-chk__line" />
        <rect x="12" y="22" width="10" height="4" rx="2" className="pond-chk__ink" />
        <rect x="25" y="22" width="11" height="4" rx="2" className="pond-chk__ink" />
        <g className="pond-chk__tag">
          <rect x="24" y="4" width="18" height="10" rx="5" />
          <circle cx="29" cy="9" r="1.6" />
        </g>
      </svg>
    ),
  },
  {
    key: 'match',
    t: 'Matches by meaning',
    d: 'Semantic search pairs those labels with each example’s requirements, even in different words, and drops what you don’t want.',
    icon: (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M12 16C24 16 24 32 36 32" className="pond-chk__link" pathLength={1} />
        <circle cx="12" cy="16" r="6" className="pond-chk__dot" />
        <circle cx="36" cy="32" r="6" className="pond-chk__dot pond-chk__dot--b" />
      </svg>
    ),
  },
  {
    key: 'filter',
    t: 'Checks metadata and filters',
    d: 'Each example’s name, company and platform are checked against the filters you’ve turned on.',
    icon: (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="18" cy="6" r="3" className="pond-chk__drop" />
        <circle cx="30" cy="6" r="3" className="pond-chk__drop pond-chk__drop--off" />
        <path d="M8 14h32L28 28v10l-8 4V28z" className="pond-chk__funnel" />
      </svg>
    ),
  },
]

function SearchChecks() {
  return (
    <ul className="pond-chk" aria-label="Three checks behind every search">
      {CHECKS.map((c) => (
        <li key={c.key} className={`pond-chk__item pond-chk--${c.key}`}>
          <span className="pond-chk__icon">{c.icon}</span>
          <span className="pond-chk__copy">
            <strong>{c.t}</strong>
            <span>{c.d}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

export function Search() {
  return (
    <section className="pond-beat pond-turn" id="search">
      <p className="pond-lbl">Search</p>
      <h2>Search finds a component or flow, or steps back to the problem and approach, so you can check you’re solving the right problem the right way.</h2>
      <p>
        Describe what you’re trying to do, the way you’d say it to a colleague, or look up a specific component or flow. Instead of hundreds of matches, you get a few approaches and what each one needs to work well.
      </p>
      <Panel tone="leaf" sticker="pink">
        <SearchWindow />
      </Panel>
      <h3 className="pond-sub">Search understands what you’re trying to do</h3>
      <SearchChecks />
      <h3 className="pond-sub">How search evolved</h3>
      <Slider tall arrows={false} notePlace="below" label="Versions of search" slides={SEARCH_WINDOW} />
    </section>
  )
}
