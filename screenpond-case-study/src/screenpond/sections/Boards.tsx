import { useEffect, useRef } from 'react'
import { MediaSlot, Slider, useReducedMotion, type Slide } from '../shared'
import type { ScreenPondSlot } from '../media'

type Shot = { t: number; z: number; x: number; y: number }

const ease = (x: number) => x * x * (3 - 2 * x)

/** Follow Save, the board list, each check, and the confirmation. */
const SAVE_SHOTS: Shot[] = [
  { t: 0, z: 1.12, x: 66, y: 38 },
  { t: 0.7, z: 1.36, x: 76, y: 30 },
  { t: 1.35, z: 1.46, x: 78, y: 30 },
  { t: 2.0, z: 1.3, x: 74, y: 42 },
  { t: 3.8, z: 1.3, x: 74, y: 44 },
  { t: 4.6, z: 1.1, x: 58, y: 55 },
  { t: 10.8, z: 1.1, x: 58, y: 55 },
  { t: 11.6, z: 1.12, x: 64, y: 52 },
  { t: 13.6, z: 1.12, x: 64, y: 52 },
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

function BoardCam({ name, shots }: { name: ScreenPondSlot; shots: Shot[] }) {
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
    <div className="pond-board-cam" ref={wrapRef}>
      <MediaSlot name={name} />
    </div>
  )
}

const BOARDS: Slide[] = [
  {
    t: 'V1: An open canvas',
    d: 'References and notes could go anywhere. You added research to a reference one section at a time, like its summary or when to use it, from buttons right above it. But a board only made sense to the person who made it.',
    slot: 'boards-1-canvas',
  },
  {
    t: 'V2: Actions in a floating bar',
    d: 'Add section, Add state and Find similar moved to a bar at the bottom of the canvas. It sat too far from the reference you’d selected, so it was hard to tell what an action would change.',
    slot: 'boards-2-actions',
  },
  {
    t: 'Now: research comes with every reference',
    d: 'Each reference you save brings its research with it. Add its summary in one click, compare two or more side by side, and leave a comment on the exact part you mean.',
    slot: 'boards-3-current',
  },
  {
    t: 'Next: Find similar',
    d: 'Find similar pulls in references like the one you’ve selected. We designed it, but it wasn’t a priority for launch.',
    slot: 'boards-4-future',
  },
]

/** The three steps on a board: save, organize, compare. */
const BOARD_STEPS: Slide[] = [
  {
    t: '1. Save references to a board',
    d: 'Save a reference to a board. Its research comes with it, so the board starts with the summary and notes already in place.',
    figure: <BoardCam name="boards-step-save" shots={SAVE_SHOTS} />,
  },
  {
    t: '2. Organize references',
    d: 'Arrange the saved references on the board so the options sit together and are easy to scan.',
    slot: 'boards-step-organize',
  },
  {
    t: '3. Compare references',
    d: 'Put two or more references side by side, ready to present. What each one needs to work well is already filled in.',
    slot: 'boards-step-compare',
  },
]

export function Boards() {
  return (
    <section className="pond-beat pond-turn" id="boards">
      <p className="pond-lbl">Boards</p>
      <h2>Boards turn saved references into design decisions, without the manual setup other tools need.</h2>
      <p>
        Each reference you save already has its research attached, so you can compare options and choose a direction
        without pasting screenshots and writing the notes by hand.
      </p>
      <Slider tall arrows={false} notePlace="below" label="Three steps on a board" slides={BOARD_STEPS} />
      <h3 className="pond-sub">Getting boards right</h3>
      <Slider tall arrows={false} notePlace="below" label="Versions of boards" slides={BOARDS} />
    </section>
  )
}
