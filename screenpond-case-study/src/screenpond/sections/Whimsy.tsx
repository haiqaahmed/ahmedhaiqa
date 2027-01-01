import { useEffect, useRef } from 'react'
import { MediaSlot, Panel, useReducedMotion } from '../shared'

type Shot = { t: number; z: number }

/** Zoom onto the logo for the click, then pull back so the snow can be seen. */
const GINGER_SHOTS: Shot[] = [
  { t: 0, z: 2.55 },
  { t: 1.7, z: 2.55 },
  { t: 2.4, z: 1 },
  { t: 4.3, z: 1 },
  { t: 5.0, z: 2.55 },
  { t: 5.85, z: 2.55 },
]

/** Zoom onto Pro as the cursor arrives, hold through the hop, then ease back. */
const PRO_SHOTS: Shot[] = [
  { t: 0, z: 1.55 },
  { t: 0.5, z: 2.45 },
  { t: 2.25, z: 2.45 },
  { t: 2.8, z: 1.55 },
]

/** Start wide, then zoom in so the lily pads and the frog are easy to see. */
const LILY_SHOTS: Shot[] = [
  { t: 0, z: 1 },
  { t: 0.45, z: 1 },
  { t: 1.35, z: 1.85 },
  { t: 6.4, z: 1.85 },
  { t: 7.4, z: 1 },
]

const ease = (x: number) => x * x * (3 - 2 * x)

function shotZoom(shots: Shot[], clip: number, time: number, duration: number) {
  const t = duration ? (time / duration) * clip : time
  let i = 0
  while (i < shots.length - 2 && t > shots[i + 1].t) i += 1
  const a = shots[i]
  const b = shots[i + 1]
  const span = b.t - a.t || 1
  const p = ease(Math.min(1, Math.max(0, (t - a.t) / span)))
  return a.z + (b.z - a.z) * p
}

function VideoCam({
  name,
  camClass,
  shots,
  clip,
}: {
  name: 'gingerbread' | 'pro-frog' | 'lily-pads'
  camClass: string
  shots: Shot[]
  clip: number
}) {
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
      media.style.transform = `scale(${shotZoom(shots, clip, video.currentTime, video.duration || clip)})`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      media.style.transform = ''
    }
  }, [calm, clip, shots])

  return (
    <div className={`pond-stage pond-one pond-hl ${camClass}`} ref={wrapRef}>
      <MediaSlot name={name} />
    </div>
  )
}

export function Whimsy() {
  return (
    <section className="pond-beat pond-turn" id="whimsy">
      <p className="pond-lbl">Whimsy</p>
      <h2>
        Work can be a lot, so we tucked small <span className="pond-joy">joys</span> around the product.
      </h2>
      <Panel tone="pink" caption="Flagship animation" style={{ marginBottom: '16px' }}>
        <div className="pond-stage pond-one pond-hl">
          <MediaSlot name="home-headline" />
        </div>
      </Panel>
      <div className="pond-whduo">
        <Panel tone="pink" caption="Pro has a plus-one">
          <VideoCam name="pro-frog" camClass="pond-pf" shots={PRO_SHOTS} clip={2.8} />
        </Panel>
        <Panel tone="pink" caption="Say hello to gingerbread frog!!">
          <VideoCam name="gingerbread" camClass="pond-gb" shots={GINGER_SHOTS} clip={5.85} />
        </Panel>
      </div>
      <Panel tone="pink" caption="Fun easter eggs inside Boards" style={{ marginTop: '16px' }}>
        <VideoCam name="lily-pads" camClass="pond-lp" shots={LILY_SHOTS} clip={7.4} />
      </Panel>
    </section>
  )
}
