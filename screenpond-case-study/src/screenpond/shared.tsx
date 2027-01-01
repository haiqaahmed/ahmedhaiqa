import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import {
  SCREEN_POND_MEDIA,
  screenPondMediaUrl,
  type ScreenPondMedia,
  type ScreenPondSlot,
} from './media'
import { MediaFrame } from './lib/MediaFrame'
import { useReducedMotion } from './lib/motion'
import StickerPeel from './StickerPeel'

/* Motion helpers and in-page links are shared with the other case studies. */
export { jumpTo, prefersReducedMotion, useReducedMotion, useTimers } from './lib/motion'

/* ---------- Frog (stand-in artwork from the reference) ---------- */

type FrogProps = { variant?: 'default' | 'night'; pupilsRef?: React.Ref<SVGGElement> }

export function Frog({ variant = 'default', pupilsRef }: FrogProps) {
  const night = variant === 'night'
  const pupils = (
    <>
      <circle cx={night ? 13.6 : 12} cy={night ? 8.6 : 11} r="2.7" fill="#172015" />
      <circle cx={night ? 28.6 : 27} cy={night ? 8.6 : 11} r="2.7" fill="#172015" />
    </>
  )
  return (
    <svg viewBox="0 0 40 30" aria-hidden="true">
      <path
        d="M3 30C1 20 3 14 6 12a7.5 7.5 0 0 1 13-5q1 .3 2 0a7.5 7.5 0 0 1 13 5c3 2 5 8 3 18z"
        fill="#3f9a2c"
      />
      <circle cx="12.5" cy="10" r="5" fill="#f7fbf2" />
      <circle cx="27.5" cy="10" r="5" fill="#f7fbf2" />
      {pupilsRef ? (
        <g className="pond-pu" ref={pupilsRef}>
          {pupils}
        </g>
      ) : (
        pupils
      )}
      <rect className="pond-lid" x="7" y="4.6" width="11" height="10.8" rx="5.4" fill="#3f9a2c" />
      <rect className="pond-lid" x="22" y="4.6" width="11" height="10.8" rx="5.4" fill="#3f9a2c" />
      <path d="M14 22q6 4 12 0" fill="none" stroke="#172015" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

/* ---------- Small table pictures used throughout ---------- */

/** `pattern`: b = bar, c = checked row, i = row. */
export function Mini({ pattern, style }: { pattern: string; style?: CSSProperties }) {
  return (
    <div className="pond-mini" style={style}>
      {[...pattern].map((c, i) =>
        c === 'b' ? <b key={i} /> : <i key={i} className={c === 'c' ? 'pond-c' : undefined} />,
      )}
    </div>
  )
}

/* ---------- Media ---------- */

export function getMedia(name: ScreenPondSlot): ScreenPondMedia {
  return SCREEN_POND_MEDIA[name]
}

export function hasMedia(name: ScreenPondSlot) {
  return Boolean(getMedia(name).src)
}

type MediaSlotProps = {
  name: ScreenPondSlot
  alt?: string
  className?: string
  hidden?: boolean
}

/** One picture or clip from the media list (see content/screenPondMedia.ts). */
export function MediaSlot({ name, alt, className, hidden }: MediaSlotProps) {
  const m: ScreenPondMedia = getMedia(name)
  return (
    <MediaFrame
      media={m}
      src={screenPondMediaUrl(m.src)}
      poster={screenPondMediaUrl(m.poster)}
      name={name}
      alt={alt}
      frameClass="pond-media"
      shellClass="pond-sh"
      className={className}
      hidden={hidden}
    />
  )
}

/* ---------- View a picture larger ---------- */

type OpenLarger = (name: ScreenPondSlot, alt?: string) => void
const LargerContext = createContext<OpenLarger>(() => {})

export function useViewLarger() {
  return useContext(LargerContext)
}

/** "View larger" button: only rendered once its slot has a picture. */
export function ViewLargerButton({
  name,
  className = 'pond-vb',
  alt,
}: {
  name: ScreenPondSlot
  className?: string
  alt?: string
}) {
  const open = useViewLarger()
  if (!hasMedia(name)) return null
  return (
    <button type="button" className={className} onClick={() => open(name, alt)}>
      View larger
    </button>
  )
}

export function ViewLargerProvider({ children }: { children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [shown, setShown] = useState<{ src: string; alt: string } | null>(null)

  const open = useCallback<OpenLarger>((name, alt) => {
    const m = getMedia(name)
    if (!m.src) return
    setShown({ src: screenPondMediaUrl(m.src), alt: alt ?? m.alt })
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (shown && dialog && !dialog.open) dialog.showModal()
  }, [shown])

  // Escape closes the picture only; it must not leave the case study.
  useEffect(() => {
    if (!shown) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.stopImmediatePropagation()
      event.preventDefault()
      dialogRef.current?.close()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [shown])

  return (
    <LargerContext.Provider value={open}>
      {children}
      <dialog
        ref={dialogRef}
        className="pond-id-dz"
        aria-label="Larger picture"
        onClose={() => setShown(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close()
        }}
      >
        <button type="button" className="pond-x" aria-label="Close" onClick={() => dialogRef.current?.close()}>
          ×
        </button>
        {shown ? <img src={shown.src} alt={shown.alt} /> : null}
      </dialog>
    </LargerContext.Provider>
  )
}

/* ---------- Coloured panel ---------- */

export type PanelTone = 'amber' | 'leaf' | 'lilac' | 'sky' | 'pink'
export type StickerTone = 'pink' | 'green' | 'sky'

const STICKER_SRC: Record<StickerTone, string> = {
  pink: 'media/interactive-pink.png?v=ink2',
  green: 'media/interactive-green.png?v=ink2',
  sky: 'media/interactive-sky.png?v=ink2',
}

const STICKER_BACK: Record<StickerTone, string> = {
  pink: '#e7b4be',
  green: '#c5e8b4',
  sky: '#d5e8ef',
}

const STICKER_ROTATE: Record<StickerTone, number> = {
  pink: 9,
  green: 6,
  sky: -11,
}

/** Crimped oval label for a demo you can try. Peels on hover and stays put. */
export function InteractiveSticker({ tone }: { tone: StickerTone }) {
  return (
    <span className={`pond-istk pond-istk--${tone}`}>
      <StickerPeel
        imageSrc={STICKER_SRC[tone]}
        width={132}
        rotate={STICKER_ROTATE[tone]}
        finish="matte"
        peelBackHoverPct={28}
        curlRadius={10}
        backColor={STICKER_BACK[tone]}
        lightingIntensity={0.4}
        shadowIntensity={0.45}
        draggable={false}
        intro={false}
      />
      <span className="pond-istk-label">Interactive</span>
    </span>
  )
}

type PanelProps = {
  tone: PanelTone
  caption?: ReactNode
  /** Extra copy that sits under the caption, still inside the shell. */
  note?: ReactNode
  /** A note to Hamna (development only), e.g. "Sample results". */
  draft?: string
  sticker?: StickerTone
  id?: string
  className?: string
  style?: CSSProperties
  children: ReactNode
}

export function Panel({ tone, caption, note, draft, sticker, id, className = '', style, children }: PanelProps) {
  return (
    <figure id={id} className={`pond-p pond-${tone} ${className}`.trim()} style={style}>
      {sticker ? <InteractiveSticker tone={sticker} /> : null}
      <div className="pond-p-frame">
        {children}
        {caption || draft ? (
          <figcaption className="pond-lib">
            {caption}
            {draft ? (
              <>
                {' '}
                <span className="pond-tag pond-draft">{draft}</span>
              </>
            ) : null}
          </figcaption>
        ) : null}
      </div>
      {note}
    </figure>
  )
}

/* ---------- Slider ---------- */

export type Slide = {
  /** Title shown in the gradient on the shell. */
  t?: string
  /** Description shown under the picture, above the slider. */
  d: string | string[]
  /** Bold question shown at the start of the slide note. */
  q?: string
  slot?: ScreenPondSlot
  /** Drawn in the shell instead of a picture or clip. */
  figure?: ReactNode
  /** Product name shown in the gradient. Falls back to the title. */
  name?: string
  /** 'top' pins the picture to its top-left corner; 'wh' gives it a white back. */
  look?: 'top' | 'wh'
  viewLarger?: boolean
  /** How long this slide stays up when the slider moves on its own. */
  autoMs?: number
}

type SliderProps = {
  label: string
  slides: Slide[]
  tall?: boolean
  arrows?: boolean
  notes?: boolean
  /** Where the slide title and description sit. Defaults to under the picture. */
  notePlace?: 'above' | 'below'
  /** Move to the next slide on its own while the slider is on screen. On by default. */
  auto?: boolean
  autoMs?: number
  dotsLabel?: string
}

function SlideNote({ slide, title = false }: { slide: Slide; title?: boolean }) {
  const lines = Array.isArray(slide.d) ? slide.d : [slide.d]
  return (
    <div className="pond-note" aria-live="polite">
      {title && slide.t ? <h3>{slide.t}</h3> : null}
      {slide.q ? (
        <p>
          <strong>{slide.q}</strong> {lines[0]}
        </p>
      ) : null}
      {(slide.q ? lines.slice(1) : lines).map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  )
}

export function Slider({
  label,
  slides,
  tall,
  arrows = true,
  notes = true,
  notePlace = 'below',
  auto = true,
  autoMs = 6000,
  dotsLabel = 'Versions',
}: SliderProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const dotsRef = useRef<(HTMLButtonElement | null)[]>([])
  const widthRef = useRef(0)
  const curRef = useRef(0)
  const [held, setHeld] = useState(false)
  const [inView, setInView] = useState(false)
  const [cur, setCur] = useState(0)
  const show = (n: number) => {
    curRef.current = n
    setCur(n)
  }
  const calm = useReducedMotion()
  const last = slides.length - 1
  const filling = auto && !calm && !held && slides.length > 1
  const pictured = slides.some((slide) => slide.slot || slide.figure)

  const go = useCallback(
    (i: number) => {
      const n = Math.max(0, Math.min(last, i))
      const track = trackRef.current
      show(n)
      if (!track) return
      track.scrollTo({ left: n * track.clientWidth, behavior: calm ? 'auto' : 'smooth' })
    },
    [calm, last],
  )

  // The arrows sit in the middle of the picture, above the caption area.
  const setFoot = useCallback(() => {
    const root = rootRef.current
    const track = trackRef.current
    if (root && track) root.style.setProperty('--foot', `${root.offsetHeight - track.offsetHeight}px`)
  }, [])

  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return
    widthRef.current = track.clientWidth
    setFoot()
    let frame = 0
    const observer = new ResizeObserver(() => {
      setFoot()
      if (track.clientWidth === widthRef.current) return
      // Keep the same slide in view when the width changes.
      // The browser may already have clamped scrollLeft, so use the slide index.
      const at = curRef.current
      widthRef.current = -1
      const put = () => track.scrollTo({ left: at * track.clientWidth, behavior: 'instant' as ScrollBehavior })
      put()
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        put()
        frame = requestAnimationFrame(() => {
          widthRef.current = track.clientWidth
          put()
          setFoot()
        })
      })
    })
    observer.observe(track)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [setFoot])

  const onScroll = () => {
    const track = trackRef.current
    if (!track || track.clientWidth !== widthRef.current) return
    show(Math.round(track.scrollLeft / widthRef.current))
  }

  const heldRef = useRef(false)
  const hold = () => {
    heldRef.current = true
    setHeld(true)
  }

  /* Back to the first slide whenever the slider leaves the screen, so readers always arrive on slide 1.
     Once someone has moved it themselves, it keeps their place. */
  useEffect(() => {
    const root = rootRef.current
    if (!root || slides.length < 2) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting || heldRef.current || curRef.current === 0) return
      show(0)
      trackRef.current?.scrollTo({ left: 0, behavior: 'instant' as ScrollBehavior })
    })
    observer.observe(root)
    return () => observer.disconnect()
  }, [slides.length])

  useEffect(() => {
    if (!auto || calm || slides.length < 2) return
    const root = rootRef.current
    if (!root) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.35))
      },
      { threshold: [0.35] },
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [auto, calm, slides.length])

  /* A slide with a clip stays up for the whole clip. Lengths are read as each clip loads. */
  const [clipMs, setClipMs] = useState<Record<number, number>>({})
  useEffect(() => {
    const track = trackRef.current
    if (!track || !auto) return
    const offs: (() => void)[] = []
    Array.from(track.children).forEach((child, i) => {
      const video = child.querySelector('video')
      if (!video) return
      const read = () => {
        if (!Number.isFinite(video.duration) || video.duration <= 0) return
        const ms = Math.round(video.duration * 1000) + 400
        setClipMs((prev) => (prev[i] === ms ? prev : { ...prev, [i]: ms }))
      }
      read()
      video.addEventListener('loadedmetadata', read)
      offs.push(() => video.removeEventListener('loadedmetadata', read))
    })
    return () => offs.forEach((off) => off())
  }, [auto, slides.length])

  /* Each clip starts from the beginning when its slide comes up. */
  useEffect(() => {
    if (!auto || held) return
    const video = trackRef.current?.children[cur]?.querySelector('video')
    if (video && video.currentTime > 0) video.currentTime = 0
  }, [auto, cur, held])

  const slideMs = slides[cur]?.autoMs ?? Math.max(autoMs, clipMs[cur] ?? 0)

  const advance = () => {
    if (!filling || !inView) return
    go((cur + 1) % slides.length)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = ({ ArrowLeft: -1, ArrowRight: 1 } as Record<string, number>)[event.key]
    if (!step) return
    event.preventDefault()
    hold()
    const n = Math.max(0, Math.min(last, cur + step))
    go(n)
    if ((event.target as HTMLElement).closest('.pond-ds')) dotsRef.current[n]?.focus({ preventScroll: true })
  }

  const slide = slides[cur]

  return (
    <div
      ref={rootRef}
      className={`pond-sl${tall ? ' pond-tall' : ''}${arrows ? '' : ' pond-sl--plain'}${notePlace === 'above' ? ' pond-sl--note-above' : ''}${filling ? ' pond-sl--fill' : ''}${filling && !inView ? ' pond-sl--wait' : ''}`}
      style={filling ? ({ '--auto-ms': `${slideMs}ms` } as CSSProperties) : undefined}
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={onKeyDown}
      onPointerDown={hold}
    >
      {notes && notePlace === 'above' ? <SlideNote slide={slide} title={!pictured} /> : null}
      {pictured ? (
        <div ref={trackRef} className="pond-track" tabIndex={0} onScroll={onScroll}>
          {slides.map((s, i) => (
            <div
              key={s.slot ?? s.t ?? i}
              className={`pond-im${s.look ? ` pond-${s.look}` : ''}`}
              aria-hidden={i !== cur || undefined}
            >
              {s.figure ?? (s.slot ? <MediaSlot name={s.slot} /> : null)}
              {s.name || s.t ? <span className="pond-lib">{s.name ?? s.t}</span> : null}
              {s.viewLarger && s.slot ? <ViewLargerButton name={s.slot} /> : null}
            </div>
          ))}
        </div>
      ) : null}
      {arrows ? (
        <>
          <button type="button" className="pond-ar pond-pv" aria-label="Previous version" disabled={cur === 0} onClick={() => { hold(); go(cur - 1) }}>
            ←
          </button>
          <button type="button" className="pond-ar pond-nx" aria-label="Next version" disabled={cur === last} onClick={() => { hold(); go(cur + 1) }}>
            →
          </button>
        </>
      ) : null}
      {notes && notePlace === 'below' ? <SlideNote slide={slide} title={!pictured} /> : null}
      <div className="pond-ds" role="tablist" aria-label={dotsLabel}>
        {slides.map((s, i) => (
          <button
            key={s.slot ?? s.t ?? i}
            ref={(el) => {
              dotsRef.current[i] = el
            }}
            type="button"
            role="tab"
            aria-label={s.t ?? s.name ?? (Array.isArray(s.d) ? s.d[0] : s.d)}
            aria-selected={i === cur}
            tabIndex={i === cur ? 0 : -1}
            className={filling && i < cur ? 'pond-done' : undefined}
            onClick={() => { hold(); go(i) }}
            onAnimationEnd={
              i === cur
                ? (event) => {
                    if (event.animationName === 'pond-ds-fill') advance()
                  }
                : undefined
            }
          />
        ))}
      </div>
    </div>
  )
}
