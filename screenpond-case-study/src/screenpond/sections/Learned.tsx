import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../shared'

const FACTS = [
  { value: 1000, suffix: '+', label: 'working components at launch, each one rebuilt and checked' },
  { value: 50, suffix: '', label: 'complete flows, with the detours included' },
  { value: 98, suffix: '%', label: 'fewer tokens for AI than reading the live page, saving about $0.43 per example' },
] as const

const BOARD = [
  {
    src: 'media/learned-post-work-meal.jpg',
    alt: 'A post-work sandwich from Alfie’s, held up outdoors.',
    caption: 'post work meal hits dif!!',
    pin: 'meal',
    width: 768,
    height: 1024,
  },
  {
    src: 'media/learned-muse-payloads.jpg',
    alt: 'An iMessage thread about making payloads for Muse, then talk of snow on Saturday.',
    caption: 'rise and grind',
    pin: 'muse',
    width: 755,
    height: 1024,
  },
  {
    src: 'media/learned-reddit-feedback.jpg',
    alt: 'A Reddit r/UXDesign post asking for feedback on a Mobbin alternative that searches by problem.',
    caption: 'constantly sharing our ideas online for feedback and visibility',
    pin: 'reddit',
    width: 616,
    height: 1024,
  },
  {
    src: 'media/learned-pinterest-frog.png',
    alt: 'Pinterest All saves, including a cute frog illustration among the saved pins.',
    caption: 'pinterest had too many cute frog inspos it was hard to choose',
    pin: 'frog',
    width: 472,
    height: 1024,
  },
] as const

const COUNT_MS = 1400

function easeOutCubic(progress: number) {
  return 1 - (1 - progress) ** 3
}

function formatFact(value: number, suffix: string) {
  return `${value.toLocaleString('en-US')}${suffix}`
}

function FactNumber({
  value,
  suffix,
  active,
}: {
  value: number
  suffix: string
  active: boolean
}) {
  const calm = useReducedMotion()
  const [shown, setShown] = useState(calm ? value : 0)
  const final = formatFact(value, suffix)

  useEffect(() => {
    if (calm) {
      setShown(value)
      return
    }
    if (!active) return
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const progress = Math.min((now - start) / COUNT_MS, 1)
      setShown(Math.round(easeOutCubic(progress) * value))
      if (progress < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active, calm, value])

  return (
    <strong>
      <b className="pond-fact-live">{formatFact(shown, suffix)}</b>
      <b className="pond-fact-hold" aria-hidden="true">
        {final}
      </b>
    </strong>
  )
}

export function Learned() {
  const factsRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)

  useEffect(() => {
    const el = factsRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setActive(true)
        observer.disconnect()
      },
      { threshold: 0.45 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="pond-beat pond-turn" id="now">
      <p className="pond-lbl">What I learned</p>
      <h2>Letting the mission guide the decisions.</h2>
      <p>
        Building Screenpond taught me the importance of having a clear product vision and staying committed to it. Our
        belief that <strong>quality matters more than quantity</strong> became a guiding principle, helping us prioritize features,
        navigate trade-offs, and make decisions that supported what we set out to build.
      </p>
      <p>
        Bringing the library to life required a significant investment of time and effort, often at the expense of my
        personal life and time with family. There were moments of doubt, but what kept me motivated was believing in
        the problem we were solving and knowing that the product I wished existed was something I had the opportunity
        to create.
      </p>
      <figure className="pond-mood">
        <div className="pond-mood-board">
          {BOARD.map((item) => (
            <figure
              key={item.pin}
              className={`pond-mood-pin pond-mood-pin--${item.pin}`}
              tabIndex={0}
            >
              <img
                src={item.src}
                alt={item.alt}
                width={item.width}
                height={item.height}
                loading="lazy"
                decoding="async"
              />
              <figcaption>{item.caption}</figcaption>
            </figure>
          ))}
        </div>
      </figure>
      <div className="pond-facts" ref={factsRef}>
        {FACTS.map((fact) => (
          <div key={fact.label}>
            <FactNumber value={fact.value} suffix={fact.suffix} active={active} />
            <span>{fact.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
