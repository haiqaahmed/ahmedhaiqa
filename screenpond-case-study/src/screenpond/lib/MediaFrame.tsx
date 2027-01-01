import { useEffect, useRef, type CSSProperties } from 'react'
import { useReducedMotion } from './motion'

/** One entry in a case study's media list. */
export type MediaEntry = {
  type?: 'image' | 'video'
  /** Best width x height, e.g. '1360 x 869'. The shell uses the same shape. */
  size: string
  src: string
  poster?: string
  preload?: 'none' | 'metadata' | 'auto'
  /** What the picture will show; the label on the empty shell. */
  shows: string
  alt: string
  /** object-position for the picture, e.g. '0 12%'. */
  pos?: string
}

/** Muted looping clip that loads and plays only while it is on screen. */
function LazyVideo({ src, poster, label, preload = 'none' }: { src: string; poster?: string; label: string; preload?: 'none' | 'metadata' | 'auto' }) {
  const ref = useRef<HTMLVideoElement>(null)
  const calm = useReducedMotion()
  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (preload !== 'none') video.load()
    const target =
      video.closest('.pond-stage, .pond-im, .pond-opener, .eb-media') ?? video.parentElement ?? video
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !calm) video.play().catch(() => {})
        else video.pause()
      },
      { threshold: 0.35 },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [calm, preload])
  return (
    <video ref={ref} src={src} poster={poster || undefined} muted loop playsInline preload={preload} controls={calm} aria-label={label} />
  )
}

type MediaFrameProps = {
  media: MediaEntry
  /** Resolved file URLs ('' when the slot is empty). */
  src: string
  poster?: string
  name: string
  alt?: string
  /** Page-prefixed class names for the frame and the empty shell. */
  frameClass: string
  shellClass: string
  className?: string
  hidden?: boolean
}

/**
 * A picture or clip. Without a `src` it is a grey shell with the slot's label
 * and size, at the picture's shape; with one, the media fills the same box,
 * so nothing moves when it arrives.
 */
export function MediaFrame({ media: m, src, poster, name, alt, frameClass, shellClass, className = '', hidden }: MediaFrameProps) {
  const label = alt ?? m.alt
  const style = { '--r': m.size.replace(' x ', '/'), ...(m.pos ? { '--pos': m.pos } : {}) } as CSSProperties
  return (
    <div className={`${frameClass} ${className}`.trim()} data-slot={name} style={style} aria-hidden={hidden || undefined}>
      {!src ? (
        <div className={shellClass} role="img" aria-label={label}>
          {m.shows}
          <small>
            {m.type === 'video' ? 'Video' : 'Image'}, {m.size}
          </small>
        </div>
      ) : m.type === 'video' ? (
        <LazyVideo src={src} poster={poster} label={label} preload={m.preload} />
      ) : (
        <img src={src} alt={label} loading="lazy" decoding="async" />
      )}
    </div>
  )
}
