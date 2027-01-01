import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../shared'

/** The site's own cut-outs: paper confetti, sprinkles and foil stars. */
/* Files live in work/screenpond/media/confetti/. */
const PIECE_FILES = [
  'confetti-01.png',
  'confetti-02.png',
  'confetti-03.png',
  'confetti-04.png',
  'confetti-05.png',
  'confetti-06.png',
  'confetti-07.png',
  'confetti-08.png',
  'confetti-09.png',
  'confetti-10.png',
  'confetti-11.png',
  'foil-star-01.png',
  'foil-star-02.png',
  'foil-star-03.png',
  'foil-star-04.png',
  'foil-star-05.png',
  'foil-star-06.png',
  'foil-star-07.png',
  'foil-star-08.png',
  'foil-star-09.png',
  'foil-star-10.png',
  'foil-star-11.png',
  'foil-star-12.png',
  'foil-star-13.png',
  'foil-star-14.png',
  'sprinkle-04.png',
  'sprinkle-05.png',
  'sprinkle-06.png',
  'sprinkle-07.png',
  'sprinkle-08.png',
  'sprinkle-09.png',
  'sprinkle-10.png',
  'sprinkle-13.png',
  'sprinkle-14.png',
  'sprinkle-15.png',
  'sprinkle-17.png',
  'sprinkle-19.png',
  'sprinkle-20.png',
  'sprinkle-22.png',
  'sprinkle-25.png',
  'sprinkle-26.png',
  'sprinkle-29.png',
]
const PIECES = PIECE_FILES.map((file) => ({
  kind: file.match(/^([a-z-]+?)-\d+\.png$/)?.[1] ?? 'confetti',
  src: `media/confetti/${file}`,
}))

/** Size range (px) per kind, small enough to suit a headline word. */
const SIZES: Record<string, [number, number]> = {
  confetti: [14, 22],
  sprinkle: [9, 17],
  'foil-star': [15, 24],
}

const COUNT = 26
const REPLAY_GAP_MS = 2200

const rand = (min: number, max: number) => min + Math.random() * (max - min)

/** Throws a burst of confetti out of the element, then cleans up after itself. */
function burst(host: HTMLElement) {
  if (prefersReducedMotion() || !PIECES.length) return
  for (let i = 0; i < COUNT; i += 1) {
    const piece = PIECES[Math.floor(Math.random() * PIECES.length)]
    const [min, max] = SIZES[piece.kind] ?? [14, 22]
    const img = document.createElement('img')
    img.src = piece.src
    img.alt = ''
    img.className = 'pond-confetti'
    img.style.width = `${Math.round(rand(min, max))}px`
    img.style.left = `${rand(15, 85)}%`
    host.appendChild(img)

    // Up and out in a fan, then a short fall as it fades.
    const angle = rand(-165, -15) * (Math.PI / 180)
    const distance = rand(50, 140)
    const dx = Math.cos(angle) * distance
    const dy = Math.sin(angle) * distance
    const fall = rand(40, 90)
    const spin = rand(-320, 320)
    const animation = img.animate(
      [
        { transform: 'translate(-50%, -50%) scale(0.3) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx * 0.85}px), calc(-50% + ${dy}px)) scale(1) rotate(${spin / 2}deg)`, opacity: 1, offset: 0.4 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + fall}px)) scale(0.9) rotate(${spin}deg)`, opacity: 0 },
      ],
      { duration: rand(2000, 3000), delay: rand(0, 220), easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)', fill: 'both' },
    )
    animation.onfinish = () => img.remove()
    animation.oncancel = () => img.remove()
  }
}

/**
 * A word that throws confetti: once when it first comes into view, and again
 * on hover. Nothing happens when reduced motion is on.
 */
export function ConfettiWord({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const last = useRef(0)

  useEffect(() => {
    const word = ref.current
    if (!word) return
    const fire = () => {
      const now = performance.now()
      if (now - last.current < REPLAY_GAP_MS) return
      last.current = now
      burst(word)
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        fire()
        observer.disconnect()
      },
      { threshold: 1, rootMargin: '0px 0px -25% 0px' },
    )
    observer.observe(word)
    word.addEventListener('pointerenter', fire)
    return () => {
      observer.disconnect()
      word.removeEventListener('pointerenter', fire)
      word.querySelectorAll('.pond-confetti').forEach((el) => el.remove())
    }
  }, [])

  return (
    <span className="pond-confetti-word" ref={ref}>
      {children}
    </span>
  )
}
