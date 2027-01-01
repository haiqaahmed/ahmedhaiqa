import { useEffect, useRef, useState } from 'react'
import { MediaSlot, Panel, Slider, useReducedMotion, type Slide } from '../shared'
import type { ScreenPondSlot } from '../media'

type Shot = { t: number; z: number; x: number; y: number }

const ease = (x: number) => x * x * (3 - 2 * x)

/** Zoom in once, then hold that framing for the rest of the clip. */
const MUSE_3_SHOTS: Shot[] = [
  { t: 0, z: 1, x: 50, y: 50 },
  { t: 1.4, z: 1.28, x: 50, y: 50 },
  { t: 21.07, z: 1.28, x: 50, y: 50 },
]

function shotCam(shots: Shot[], time: number) {
  let i = 0
  while (i < shots.length - 2 && time > shots[i + 1].t) i += 1
  const a = shots[i]
  const b = shots[i + 1] ?? a
  const span = b.t - a.t || 1
  const p = ease(Math.min(1, Math.max(0, (time - a.t) / span)))
  return {
    z: a.z + (b.z - a.z) * p,
    x: a.x + (b.x - a.x) * p,
    y: a.y + (b.y - a.y) * p,
  }
}

function camTransform(z: number, x: number, y: number) {
  const tx = Math.min(0, Math.max(100 - 100 * z, 50 - x * z))
  const ty = Math.min(0, Math.max(100 - 100 * z, 50 - y * z))
  return `translate(${tx}%, ${ty}%) scale(${z})`
}

function MuseCam({ name, shots }: { name: ScreenPondSlot; shots: Shot[] }) {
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
      const cam = shotCam(shots, video.currentTime)
      media.style.transform = camTransform(cam.z, cam.x, cam.y)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      media.style.transform = ''
    }
  }, [calm, shots])

  return (
    <div className="pond-muse-cam" ref={wrapRef}>
      <MediaSlot name={name} />
    </div>
  )
}

const VERSIONS: Slide[] = [
  {
    t: 'V1: Capture one component at a time',
    d: 'You named a component, picked it on the page, and pressed shortcuts to capture each state, like hover, with a note on what caused it. Muse then generated the code. But a component could only be added once. You couldn’t edit it later or capture the parts around it, so states that changed other parts of the page were hard to grab.',
    slot: 'muse-1-generated',
  },
  {
    t: 'V2: Edit components and add variants',
    d: 'You could now update a component already in the library instead of starting over. Related elements, like the header of a menu, were captured with the component, hard-to-click parts could be found by their class name, and each component could have up to 12 variants.',
    slot: 'muse-2-one-part',
  },
  {
    t: 'Now: Whole flows, with AI on the side',
    d: 'Muse now has its own browser. You use the real product as normal, and Muse captures every screen and state, maps them as a flow with its main path and branches, and builds the components on top, with no shortcuts or screenshots. A chat on the side handles refinements, and most days are spent talking to Muse. One flow can produce 10+ components, which also fills the similar components and flows section.',
    figure: <MuseCam name="muse-3-chat" shots={MUSE_3_SHOTS} />,
  },
]

const COUNT_MS = 1400

function easeOutCubic(progress: number) {
  return 1 - (1 - progress) ** 3
}

function MuseMetric({
  active,
  final,
  format,
}: {
  active: boolean
  final: string
  format: (progress: number) => string
}) {
  const calm = useReducedMotion()
  const [shown, setShown] = useState(calm ? final : format(0))

  useEffect(() => {
    if (calm) {
      setShown(final)
      return
    }
    if (!active) return
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const progress = Math.min((now - start) / COUNT_MS, 1)
      setShown(progress < 1 ? format(easeOutCubic(progress)) : final)
      if (progress < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active, calm, final, format])

  return (
    <strong>
      <b className="pond-fact-live">{shown}</b>
      <b className="pond-fact-hold" aria-hidden="true">
        {final}
      </b>
    </strong>
  )
}

function formatCost(progress: number) {
  const low = (0.2 * progress).toFixed(2)
  const high = progress >= 1 ? '3' : String(Math.round(3 * progress))
  return `$${low}–$${high}`
}

function formatQuicker(progress: number) {
  return `${Math.round(30 * progress)}% quicker`
}

function formatFeatures(progress: number) {
  return `${Math.round(5 * progress)}+ features`
}

export function Muse() {
  const metricsRef = useRef<HTMLDivElement>(null)
  const [metricsOn, setMetricsOn] = useState(false)

  useEffect(() => {
    const el = metricsRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setMetricsOn(true)
        observer.disconnect()
      },
      { threshold: 0.45 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="pond-beat pond-turn" id="building">
      <p className="pond-lbl">Muse, our own tool</p>
      <h2>
        We built Muse, our internal tool that turns real product interactions into working library examples at scale.
      </h2>
      <p>
        Making each component and flow by hand was too slow, so Muse collects, recreates and manages the library in one
        place. It takes a screenshot or recording of a real interaction, then GPT-6 Astra and Claude Opus on Amazon
        Bedrock rebuild it as a working example for about $0.20 to $3, depending on how complex it is.
      </p>
      <h3 className="pond-sub pond-id-making" id="making">
        Creating a reference
      </h3>
      <p>
        Record the flow in the browser, collect the screens, and build the components with their states. Overlay them on
        the screen, test them, and add the trigger points so the flow is interactive. Here’s how a Pinterest Create a pin
        flow gets into the library.
      </p>
      <Panel tone="sky" caption="A Pinterest Create a pin flow in Muse">
        <div className="pond-stage pond-one pond-hl">
          <MediaSlot name="muse-create-pin" />
        </div>
      </Panel>
      <h3 className="pond-sub pond-id-versions" id="versions">
        How the tool evolved
      </h3>
      <p>
        We treated Muse like a real product, so each version made our work faster and cheaper.
      </p>
      <Slider arrows={false} label="Versions of Muse" slides={VERSIONS} />
      <div className="pond-facts pond-muse-metrics" ref={metricsRef}>
        <div>
          <MuseMetric active={metricsOn} final="$0.20–$3" format={formatCost} />
          <span>to generate a component or flow, with credits spent only on the part you pick.</span>
        </div>
        <div>
          <MuseMetric active={metricsOn} final="30% quicker" format={formatQuicker} />
          <span>to create a component or flow.</span>
        </div>
        <div>
          <MuseMetric active={metricsOn} final="5+ features" format={formatFeatures} />
          <span>added to make the tool quick to learn, so it’s ready for a bigger team.</span>
        </div>
      </div>
    </section>
  )
}
