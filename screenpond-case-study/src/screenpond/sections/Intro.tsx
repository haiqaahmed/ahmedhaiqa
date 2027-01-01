import { useEffect, useRef } from 'react'
import { MediaSlot, Slider, useReducedMotion, type Slide } from '../shared'
import { PositionChart } from './PositionChart'

type ZoomShot = { t: number; z: number }

const ease = (x: number) => x * x * (3 - 2 * x)

/** Straight center zoom on the key clicks, then back out. Times match the 1.2× clip. */
const OPENING_SHOTS: ZoomShot[] = [
  { t: 0, z: 1 },
  { t: 3.55, z: 1 },
  { t: 4.0, z: 1.14 },
  { t: 4.65, z: 1.14 },
  { t: 5.1, z: 1 },
  { t: 5.85, z: 1 },
  { t: 6.3, z: 1.14 },
  { t: 6.95, z: 1.14 },
  { t: 7.4, z: 1 },
  { t: 8.25, z: 1 },
  { t: 8.75, z: 1.14 },
  { t: 9.55, z: 1.14 },
  { t: 10.05, z: 1 },
  { t: 16.55, z: 1 },
  { t: 17.05, z: 1.14 },
  { t: 17.85, z: 1.14 },
  { t: 18.35, z: 1 },
  { t: 25.15, z: 1 },
  { t: 25.65, z: 1.14 },
  { t: 26.45, z: 1.14 },
  { t: 26.95, z: 1 },
  { t: 51.05, z: 1 },
  { t: 51.55, z: 1.14 },
  { t: 52.35, z: 1.14 },
  { t: 52.85, z: 1 },
  { t: 61.55, z: 1 },
  { t: 62.05, z: 1.14 },
  { t: 62.85, z: 1.14 },
  { t: 63.35, z: 1 },
  { t: 64.75, z: 1 },
  { t: 65.25, z: 1.14 },
  { t: 66.05, z: 1.14 },
  { t: 66.55, z: 1 },
  { t: 68.1, z: 1 },
]

function shotZoom(shots: ZoomShot[], time: number) {
  let i = 0
  while (i < shots.length - 2 && time > shots[i + 1].t) i += 1
  const a = shots[i]
  const b = shots[i + 1] ?? a
  const span = b.t - a.t || 1
  const p = ease(Math.min(1, Math.max(0, (time - a.t) / span)))
  return a.z + (b.z - a.z) * p
}

function OpeningCam() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const calm = useReducedMotion()

  useEffect(() => {
    const wrap = wrapRef.current
    const media = wrap?.querySelector<HTMLElement>('.pond-media')
    const video = wrap?.querySelector('video')
    if (!wrap || !media || !video) return
    if (calm) {
      media.style.transform = ''
      return
    }
    let raf = 0
    const tick = () => {
      media.style.transform = `scale(${shotZoom(OPENING_SHOTS, video.currentTime)})`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      media.style.transform = ''
    }
  }, [calm])

  return (
    <div className="pond-opener" ref={wrapRef}>
      <MediaSlot name="opening" />
    </div>
  )
}

export function Overview({ titleId }: { titleId: string }) {
  return (
    <section className="pond-id-top" id="top" aria-labelledby={titleId}>
      <OpeningCam />
      <h1 id={titleId} tabIndex={-1} style={{ marginTop: '44px' }}>
        Screenpond helps designers learn from real products and leave with code to use.
      </h1>
      <div className="pond-meta">
        <dl>
          <div className="pond-meta-role">
            <dt>Role</dt>
            <dd>Co-founder</dd>
          </div>
          <div className="pond-meta-time">
            <dt>Timeline</dt>
            <dd>September 2026 to present</dd>
          </div>
          <div className="pond-meta-scope">
            <dt>Scope</dt>
            <dd>Product design, product engineering</dd>
          </div>
        </dl>
        <a
          className="pond-try"
          href="https://screenpond.com"
          target="_blank"
          rel="noreferrer"
          aria-label="Try Screenpond (opens in a new tab)"
        >
          Try Screenpond
        </a>
      </div>
    </section>
  )
}


/** The two things that make today's libraries hard to learn from, then where Screenpond sits. */
const GAPS: Slide[] = [
  {
    d: 'Mobbin shows screenshots, but little of the thinking behind them. The prototypes are static, so it’s hard to see the nuance, or even tell whether you’re looking at the right solution for your problem. The sheer number of screens can also bury what matters.',
    slot: 'problem-mobbin',
    name: 'Mobbin',
    autoMs: 16000,
  },
  {
    d: 'Libraries like 21st.dev provide code, but most of it is open source or made by the community, so designers have to judge the quality themselves. The design decisions are left out, and these libraries cater to developers more than to designers who build. 21st.dev also has a lot of AI slop.',
    slot: 'problem-21st',
    name: '21st.dev',
  },
  {
    t: 'Where Screenpond sits',
    d: 'Mobbin, Refero and Dribbble lean visual. 21st.dev and shadcn/ui lean toward code. Screenpond aims to bridge the two.',
    figure: <PositionChart />,
  },
]

export function Problem() {
  return (
    <section className="pond-beat pond-id-problem" id="problem">
      <p className="pond-lbl">The problem</p>
      <h2>The way designers find and build has changed. Libraries haven’t.</h2>
      <p>
        Designers study other products to learn how they solved a problem. Today’s libraries, like Mobbin and
        21st.dev, make that hard in two ways.
      </p>
      <Slider
        auto
        autoMs={6000}
        arrows={false}
        notePlace="below"
        label="Mobbin, 21st.dev, and where Screenpond sits"
        dotsLabel="Libraries"
        slides={GAPS}
      />
    </section>
  )
}

/** Find it, try it, then explain it: the three steps of using Screenpond. */
const STEPS: Slide[] = [
  {
    t: 'Find it',
    d: 'Search by problem, approach, component or flow, in your own words.',
    slot: 'solution-find',
    autoMs: 8600,
  },
  {
    t: 'Try it',
    d: 'Use the real thing, see why it works and copy the code.',
    slot: 'solution-try',
    autoMs: 21500,
  },
  {
    t: 'Explain it',
    d: 'Compare your options and share the reasons with your team.',
    slot: 'solution-explain',
    autoMs: 24500,
  },
]

export function Solution() {
  return (
    <section className="pond-beat pond-turn pond-id-solution" id="solution">
      <p className="pond-lbl">The solution</p>
      <h2>Screenpond helps designers discover real solutions through interactive components, user flows, working code, and collaborative research boards.</h2>
      <p>
        Describe a problem in your own words, like “let people edit 200 invoices at once”, and see how real products
        solved it. You can try each component, follow the whole flow from start to finish and copy the code. Then save
        the best examples to a board, where your team can compare them and agree on what to build.
      </p>
      <Slider
        auto
        autoMs={6000}
        arrows={false}
        notePlace="below"
        label="Find it, try it, and explain it"
        dotsLabel="Steps"
        slides={STEPS}
      />
    </section>
  )
}
